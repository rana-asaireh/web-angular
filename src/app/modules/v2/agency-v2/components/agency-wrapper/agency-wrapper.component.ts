import { Component, OnInit } from '@angular/core';
import { Agency, AgencyStatistics } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	ActivatedRoute,
	ParamMap,
	PRIMARY_OUTLET,
	Router,
	UrlSegment,
	UrlSegmentGroup,
	UrlTree,
} from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { USER_TYPES } from '@shared/constants/users';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { SubmitAgencyModalComponent } from 'src/app/modules/agency/submit-agency-modal/submit-agency-modal.component';

@Component({
	selector: 'hyr-agency-wrapper',
	templateUrl: './agency-wrapper.component.html',
	styleUrls: ['./agency-wrapper.component.scss'],
})
export class AgencyWrapperComponent implements OnInit {
	agency!: Agency;
	agencyStatistics!: AgencyStatistics;
	agencyId = '';
	canUpdate = false;
	canDelete = false;
	isAgencyAdmin = true;
	addAgencyModalReference: NgbModalRef | null = null;
	canListSharedApplication = false;
	SHARED_JOBS = 'shared-jobs';
	activeId = this.SHARED_JOBS;
	CURRENT_LANGUAGE = '';

	routing = [
		{
			route: 'shared-jobs',
			name: 'sharedJobs',
			label: 'shared_jobs',
		},
		{
			route: 'shared-applications/applications',
			name: 'sharedApplications',
			label: 'shared_applications',
		},
		{
			route: 'employees',
			name: 'employees',
			label: 'employees',
		},
		{
			route: 'shared-documents',
			name: 'sharedDocuments',
			label: 'shared_documents',
		},
	];

	constructor(
		private currentUserService: CurrentUserService,
		private agencyService: AgencyService,
		private route: ActivatedRoute,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
	) {
		this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup.segments;
			this.activeId = this.router.url.includes('shared-applications')
				? segments[segments.length - 2].path + '/' + segments[segments.length - 1].path
				: segments[segments.length - 1].path;
		});
	}

	ngOnInit(): void {
		this.currentUserService.currentLanguage$.subscribe(lang => {
			this.CURRENT_LANGUAGE = lang;
		});

		this.route.paramMap.subscribe((params: ParamMap) => {
			this.agencyId = params.get('id') as string;
			this.getAgencyStatistics(this.agencyId);
			// if user type is agency then get the agency from active user data
			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				const user = this.currentUserService.getUserData().user;
				if (user.parent) {
					this.agency = user.parent;
					this.isAgencyAdmin = false;
				} else {
					this.agency = (user as any) as Agency;
				}
			}
			// if admin then get it from details api
			else {
				this.getAgencyDetails(this.agencyId);
			}
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canListSharedApplication =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.getUserType() === USER_TYPES.AGENCY ||
			this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_SHARED_APPLICATIONS);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DELETE);
	}

	getAgencyStatistics(agencyId: string | undefined): void {
		this.agencyService.getAgencyStatistics(agencyId).subscribe(data => {
			this.agencyStatistics = data;
		});
	}

	getAgencyDetails(agencyId: string): void {
		this.agencyService.getAgencyDetails(agencyId).subscribe(data => {
			if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
				translateDropDownField(data.country);
				translateDropDownField(data.city);
			}
			this.agency = data;
		});
	}

	showEditAgencyModal(): void {
		this.addAgencyModalReference = this.modalService.open(SubmitAgencyModalComponent, {
			size: 'lg',
			centered: true,
		});

		this.addAgencyModalReference.componentInstance.agency = this.agency;

		this.addAgencyModalReference.result.then(
			(value: any) => {
				this.agencyService.updateAgency(value.value, this.agencyId).subscribe(() => {
					this.toastService.show(this.translateService.instant('agency.agency_updated_successfully'), {
						classname: 'bg-success text-light',
					});
					this.getAgencyDetails(this.agencyId);
				});
			},
			() => {},
		);
	}

	deleteAgency(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('agency.are_you_sure_want_to_remove_this_agency');
		modal.result
			.then(result => {
				if (result) {
					this.agencyService
						.deleteAgency({ deleted: this.agency.deleted, _id: this.agencyId })
						.subscribe(() => {
							this.toastService.show(
								this.translateService.instant('agency.agency_removed_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							setTimeout(() => {
								this.router.navigate(['/admin/agency/list']);
							}, REDIRECT_AFTER_TIME);
						});
				}
			})
			.catch(() => {});
	}
}
