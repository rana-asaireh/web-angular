import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Level, OrgStructure, OrgStructureUnitModel, Unit } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { OrgUnitSubmitComponent } from '../org-unit-submit/org-unit-submit.component';
import { OrgUnitExtraApproversComponent } from '../org-struct-approvers/org-struct-approvers.component';
import { Language } from '@shared/models/language';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	units!: OrgStructureUnitModel;
	levels: Level[] = [];
	orgStructureId = '';
	selectedLevelId = '';
	selectedLevelIndex = 0;
	orgStructure: OrgStructure | null = null;
	clickedUnit!: Unit;
	loading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	openedUnits: { [param: string]: boolean } = {};
	availableLanguages: Language[] = [];
	orgLogo=''
	websiteSetting!:WebsiteSettings

	constructor(
		private orgUnitsList: OrgStructureUnitsService,
		private orgStructureService: OrgStructureService,
		private translate: TranslateService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private currentUserService: CurrentUserService,
		private websiteSettingService:WebsiteSettingsService
	) {}

	ngOnInit(): void {
		this.orgStructureId = this.route.snapshot.params.id;
		this.loadWebsiteSettings()
		this.loadOrgStructureLevels();
		this.initRoles();
		this.getAvailableSystemLanguages();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_DELETE);
	}

	loadWebsiteSettings():void{
		this.websiteSettingService.websiteSettingsObservable$.subscribe((data)=>{
			this.websiteSetting = data;
		})
	}

	loadOrgStructureLevels(): void {
		this.orgStructureService.getItem(this.orgStructureId).subscribe((data: OrgStructure) => {
			this.orgStructure = data;
				this.loadLogo();
			if (data.levels.length) {
				this.selectedLevelId = data.levels[0]._id;
				this.getDirectLevelUnits();
			}
		});
	}

	openExtraApproversPopup(): void {
		const modalReference = this.modalService.open(OrgUnitExtraApproversComponent);
		modalReference.componentInstance.currentFinalApprovers = this.orgStructure?.final_approvers;
		modalReference.componentInstance.orgStructureId = this.orgStructureId;
		modalReference.result.then(
			() => {
				if (this?.orgStructure?.final_approvers) {
					this.orgStructure.final_approvers = modalReference.componentInstance.currentFinalApprovers;
				}
			},
			() => {},
		);
	}
	openCreateOrgUnitPopup(): void {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
			size: 'lg',
		});
		modalReference.componentInstance.organization = this.orgStructure;
		modalReference.componentInstance.availableLanguages = this.availableLanguages;
		modalReference.result.then(
			() => {
				this.getDirectLevelUnits();
			},
			() => {},
		);
	}

	getAvailableSystemLanguages(): Language[] | void {
		this.currentUserService.getAvailableLanguages().subscribe((data: Language[]) => {
			this.availableLanguages = data;
		});
	}

	openEditUnit(unit: any): void {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent);
		modalReference.componentInstance.unitId = unit._id;
		modalReference.componentInstance.availableLanguages = this.availableLanguages;
		modalReference.componentInstance.organization = this.orgStructure;
		modalReference.result.then(
			() => {
				this.getDirectLevelUnits();
			},
			() => {},
		);
	}

	openDeleteUnit(unit: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_header',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_body',
		);
		modalReference.result.then(() => {
			this.loading = true;
			this.orgUnitsList.deleteUnit(unit).subscribe(() => {
				this.loading = false;
				this.toastService.show(this.translate.instant('settings.org_structure.unit.deleted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.getDirectLevelUnits();
			});
		});
	}

	getDirectLevelUnits(): void {
		this.orgUnitsList.getDirectLevelUnits(this.selectedLevelId, { limit: 4000 }).subscribe(results => {
			this.units = results;
			this.units.docs.forEach(unit => {
				if (this.openedUnits[unit?._id || '']) {
					this.getDirectUnitChildren(unit);
				}
			});
		});
	}

	getDirectUnitChildren(unit: any): void {
		this.orgUnitsList.getDirectUnitChildren(unit._id, { limit: 4000 }).subscribe(results => {
			unit.children = results.docs;
			unit.children.forEach((child: any) => {
				if (this.openedUnits[child?._id || '']) {
					this.getDirectUnitChildren(child);
				}
			});
		});
	}

	orgLevelSelected(level: Level): void {
		if (level.index) {
			this.selectedLevelIndex = level.index;
		}
		this.selectedLevelId = level._id;
		this.getDirectLevelUnits();
	}

	unitItemToggled(event: any): void {
		if (event.expand) {
			this.openedUnits[event.item._id] = true;
			this.getDirectUnitChildren(event.item);
		} else {
			this.openedUnits[event.item._id] = false;
		}
	}
	loadLogo():void{
			this.orgLogo= apiPaths.files.getFile.replace(
				'{file_key}',
				encodeURIComponent(this.orgStructure?.logo || this.websiteSetting?.logo),
			);
	}
}
