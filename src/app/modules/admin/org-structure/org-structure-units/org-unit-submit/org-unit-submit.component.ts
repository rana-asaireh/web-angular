import { Unit } from '@shared/models/org-structure';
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
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-org-unit-submit',
	templateUrl: './org-unit-submit.component.html',
	styleUrls: ['./org-unit-submit.component.scss'],
})
export class OrgUnitSubmitComponent implements OnInit {
	@Input() availableLanguages: Language[] = [];
	modal: NgbActiveModal;
	form: NgForm | null = null;
	hiringManagersList: any;
	parentUintList: any;
	loading = false;
	// should be passed from caller
	unitId = '';
	organization: OrgStructure | null = null;
	currentUnit: any;
	adminsList: AdminsList | null = null;
	websiteSettings!: WebsiteSettings;
	modalSchema: ModalWrapper = {
		title: !this.unitId ? 'settings.org_structure.unit.create_new' : 'settings.org_structure.unit.edit_unit',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};
	constructor(
		public activeModal: NgbActiveModal,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private toastService: ToastService,
		private translate: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.modal = activeModal;
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
		});
	}

	ngOnInit(): void {
		const params: { [param: string]: string | string[] } = {
			status: 'active',
			limit: '4000',
		};
		if (this.websiteSettings?.filter_by_org) {
			params.org_structures = this.organization?._id ? [this.organization._id] : [];
		}
		this.orgStructureUnitsService.getAdmins(params).subscribe(
			data => {
				this.adminsList = { ...data };
				this.hiringManagersList = { ...data };
				this.hiringManagersList.docs = data.docs.filter(admin =>
					(admin.roles as Role[]).some(role => role.name === 'Hiring Manager'),
				);
			},
			() => {},
		);
		if (this.unitId) {
			this.orgStructureUnitsService.getUnit(this.unitId).subscribe(result => {
				this.currentUnit = result;
			});
		}
	}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}

	formSubmitted(): void {}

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

	closeModal(): void {
		if (this.form) {
			this.form.control.markAllAsTouched();
			if (!this.form.invalid) {
				const orgUnitTranslation = {};
				this.form.value.translations.forEach((translation: any) => {
					orgUnitTranslation[Object.keys(translation)[0]] = Object.values(translation)[0];
				});
				const formData = this.form.value;
				// to keep support old data in the backend
				formData.name = orgUnitTranslation[LANGUAGE.AR.toUpperCase()]?.name
					? orgUnitTranslation[LANGUAGE.AR.toUpperCase()]?.name
					: orgUnitTranslation[LANGUAGE.EN.toUpperCase()]?.name;
				formData.hiring_managers = formData.hiringManagers || [];
				formData.approvers = formData.approvers || [];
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
									delay: TOAST_DEFAULT_DELAY,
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
									delay: TOAST_DEFAULT_DELAY,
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
