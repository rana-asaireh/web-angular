import { ApproversForm, Unit } from '@shared/models/org-structure';
import { Component, Input, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { AdminsList } from '@shared/models/admin.model';
import { OrgStructure } from '@shared/models/org-structure';
import { Role } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';
import { Language } from '@shared/models/language';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { BUSINESS_PARTNER_ROLE } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { objectDeepCopy } from '@shared/utilities/object';

@Component({
	selector: 'hyr-org-unit-submit',
	templateUrl: './org-unit-submit.component.html',
	styleUrls: ['./org-unit-submit.component.scss'],
})
export class OrgUnitSubmitComponent implements OnInit {
	@Input() availableLanguages: Language[] = [];
	@Input() currentUnit: Unit | null = null;
	modal: NgbActiveModal;
	form: NgForm | null = null;
	hiringManagersList: any;
	businessPartnersList?: AdminsList;
	parentUintList: any;
	loading = false;
	// should be passed from caller
	unitId = '';
	organization: OrgStructure | null = null;
	adminsList!: AdminsList;
	modalSchema: ModalWrapper = {};
	isJobVacancyApproverCycleEnabled = false;
	isApproverCycleForOfferRequisitionEnabled = false;
	canFilterByOrgStructure = false;

	constructor(
		public activeModal: NgbActiveModal,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private toastService: ToastService,
		private translate: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.loadWebsiteSettings();
		this.unitId = this.currentUnit?._id || '';
		const params: { [param: string]: string | string[] } = {
			status: 'active',
			limit: '4000',
		};
		if (this.canFilterByOrgStructure) {
			params.org_structures = this.organization?._id ? [this.organization._id] : [];
		}
		this.orgStructureUnitsService.getAdmins(params).subscribe(
			data => {
				this.adminsList = { ...data };
				this.hiringManagersList = { ...data };
				this.hiringManagersList.docs = data.docs.filter(admin =>
					(admin.roles as Role[]).some(role => role.name === 'Hiring Manager'),
				);
				this.businessPartnersList = {
					...data,
					docs: data.docs.filter(admin =>
						(admin.roles ?? []).some(role => role.name === BUSINESS_PARTNER_ROLE),
					),
				};
			},
			() => {},
		);

		this.modalSchema = {
			title: !this.unitId ? 'settings.org_structure.unit.create_new_unit' : 'settings.update',
			submitLabel: !this.unitId ? 'others.submit' : 'settings.update',
		};
	}

	loadWebsiteSettings(): void {
		const {
			approver_cycle_for_offer_requisition,
			job_vacancy_approver_cycle_enabled,
			filter_by_org,
		} = this.websiteSettingsService.getWebsiteSettings();
		this.canFilterByOrgStructure = filter_by_org;
		this.isApproverCycleForOfferRequisitionEnabled = approver_cycle_for_offer_requisition;
		this.isJobVacancyApproverCycleEnabled = job_vacancy_approver_cycle_enabled;
	}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}

	levelChanged(
		dropdownChangeEvent: {
			id: string;
			input: any;
		} | null,
	): void {
		if (dropdownChangeEvent && dropdownChangeEvent.id) {
			this.orgStructureUnitsService.getParentLevelUnits(dropdownChangeEvent.id).subscribe(
				data => {
					this.parentUintList = data?.units?.filter((unit: Unit) => unit._id !== this.unitId);
				},
				() => {},
			);
		}
	}

	onSubmit(): void {
		this.closeModal();
	}

	/**
	 * Handles the logic for multi-level approvers in the approvers form.
	 *
	 * - Determines if multi-level approval is enabled based on the `multi_level` property.
	 * - Updates the `multi_level` property to reflect its boolean state.
	 * - If multi-level approval is disabled and there are no admins in the first approver,
	 *   clears the `approvers` array.
	 *
	 * @param params - An object containing the `approvers` form data.
	 */
	handleMultiLevelApprovers({ approvers }: { approvers: ApproversForm }): void {
		const isMultiLevel = !!approvers?.multi_level;
		approvers.multi_level = isMultiLevel;
		if (!isMultiLevel && !approvers?.approvers?.[0]?.admins?.length) {
			approvers.approvers = [];
		}
	}

	closeModal(): void {
		if (this.form) {
			this.form.control.markAllAsTouched();
			if (!this.form.invalid) {
				const formValue = objectDeepCopy(this.form.value);
				const orgUnitTranslation = {};
				formValue.translations.forEach((translation: any) => {
					orgUnitTranslation[Object.keys(translation)[0]] = Object.values(translation)[0];
				});
				const formData = formValue;
				// to keep support old data in the backend
				formData.name = orgUnitTranslation[LANGUAGE.AR.toUpperCase()]?.name
					? orgUnitTranslation[LANGUAGE.AR.toUpperCase()]?.name
					: orgUnitTranslation[LANGUAGE.EN.toUpperCase()]?.name;
				formData.hiring_managers = formData.hiringManagers || [];
				this.handleMultiLevelApprovers({ approvers: formData.approvers });
				if (this.isJobVacancyApproverCycleEnabled) {
					this.handleMultiLevelApprovers({ approvers: formData.job_vacancy_approvers });
					formData.job_vacancy_approvers.multi_level = !!formData.job_vacancy_approvers.multi_level;
				}
				if (this.isApproverCycleForOfferRequisitionEnabled) {
					this.handleMultiLevelApprovers({ approvers: formData.offer_requisition_approvers });
					formData.offer_requisition_approvers.multi_level = !!formData.offer_requisition_approvers
						.multi_level;
				}
				formData.translations = orgUnitTranslation;
				formData.can_assign_recruiter = !!formData.can_assign_recruiter;
				this.loading = true;
				if (this.unitId) {
					formData._id = this.unitId;
					this.orgStructureUnitsService.updateUnit(formData).subscribe(
						() => {
							this.modal.close();
							this.toastService.show(
								this.translate.instant('settings.org_structure.unit.updated_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loading = false;
						},
						_ => {
							this.loading = false;
						},
					);
				} else {
					this.orgStructureUnitsService.createUnit(formData).subscribe(
						() => {
							this.modal.close();
							this.toastService.show(
								this.translate.instant('settings.org_structure.unit.created_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loading = false;
						},
						_ => {
							this.loading = false;
						},
					);
				}
			}
		}
	}
}
