import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { USER_TYPES } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Agency, AgencyStatistics } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { SubmitAgencyModalComponent } from 'src/app/modules/agency/submit-agency-modal/submit-agency-modal.component';
import { AuthService } from '@modules/auth/auth.service';

@Component({
	selector: 'hyr-agency-profile',
	templateUrl: './agency-profile.component.html',
	styleUrls: ['./agency-profile.component.scss'],
})
export class AgencyProfileComponent implements OnInit, OnDestroy {
	agency!: Agency;
	agencyStatistics!: AgencyStatistics;
	canUpdate = false;
	canDelete = false;
	canListSharedApplication = false;
	isAgencyAdmin = true;
	agencyId = '';
	addAgencyModalReference: NgbModalRef | null = null;
	currentLang = LANGUAGE.EN;
	statisticsSubscription!: Subscription;
	constructor(
		private currentUserService: CurrentUserService,
		private agencyService: AgencyService,
		private route: ActivatedRoute,
		public modalService: NgbModal,
		private authService: AuthService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.agencyId = params.get('id') as string;
			this.getAgencyStatistics(this.agencyId);
			// if user type is agency then get the agency from active user data
			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				this.getCurrentAgencyDetails();
			}
			// if admin then get it from details api
			else {
				this.getAgencyDetails(this.agencyId);
			}
		});
		this.initRoles();
		this.statisticsSubscription = this.agencyService.statisticsSubject.subscribe(() => {
			this.getAgencyStatistics(this.agencyId);
		});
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
	getCurrentAgencyDetails(): void {
		this.currentUserService.getCurrentUserDataAPI().subscribe(({ user }) => {
			const userCode = this.authService.decrypt(user);
			const userJson = JSON.parse(userCode);
			if (userJson.parent) {
				this.agency = userJson.parent;
				this.isAgencyAdmin = false;
			} else {
				this.agency = userJson as Agency;
			}
			if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
				translateDropDownField(this.agency.country);
				translateDropDownField(this.agency.city);
			}
		});
	}

	showEditAgencyModal(): void {
		this.addAgencyModalReference = this.modalService.open(SubmitAgencyModalComponent, {
			size: 'lg',
			centered: true,
		});

		this.addAgencyModalReference.componentInstance.agency = this.agency;

		this.addAgencyModalReference.result.then(
			() => {
				this.getAgencyDetails(this.agencyId);
			},
			() => {},
		);
	}

	deleteAgency(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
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

	ngOnDestroy(): void {
		this.statisticsSubscription.unsubscribe();
	}
}
