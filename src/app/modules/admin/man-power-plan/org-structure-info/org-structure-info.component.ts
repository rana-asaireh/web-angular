import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ORG_STRUCTURE_SHOW_AS_OPTIONS } from '@shared/constants/general';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { UnitLevel } from '@shared/models/org-structure';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-org-structure-info',
	templateUrl: './org-structure-info.component.html',
	styleUrls: ['./org-structure-info.component.scss'],
})
export class OrgStructureInfoComponent implements OnChanges {
	@Input() jobPost!: JobPost | JobPostGETModel;
	@Input() lang = '';
	@Input() showAs: ORG_STRUCTURE_SHOW_AS_OPTIONS = 'withCommas';
	@ViewChild('orgModal') orgModal: any;
	hiringManagers: string[] = [];
	recruiters: string[] = [];
	formattedUnits: string[] = [];
	formattedUnitsAndLevels?: { unitName: any; levelName?: string }[] = [];
	NUMBER_OF_LEVELS_TO_SHOW = 3;
	lastOrgUnit?: string;
	modalSchema!: ModalWrapper;
	activeModal?: NgbModalRef;
	currentUserLanguage = '';
	constructor(
		public translateService: TranslateService,
		private modal: NgbModal,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnChanges(change: SimpleChanges): void {
		if (change.jobPost) {
			this.fillHiringMangers();
			this.fillRecruiters();
			this.formatUnits();
		}
	}

	fillRecruiters(): void {
		const fullNamePipe = new FullNamePipe();
		this.recruiters =
			this?.jobPost?.basic_details?.recruiters?.map((rec: any) => {
				return fullNamePipe.transform(rec as any);
			}) || [];
	}

	fillHiringMangers(): void {
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				if (this.hiringManagers.indexOf(adminSt) === -1) {
					this.hiringManagers.push(adminSt);
				}
			}
		}
	}

	formatUnits(): void {
		if (this.showAs === 'withCommas') {
			this.formattedUnits = this.jobPost?.basic_details?.org_structure_units.map((unit, i, unitsArr) =>
				(
					(unit.translations && unit.translations?.[this.lang] && unit.translations?.[this.lang].name) ||
					unit.name
				)
					.trim()
					.concat(unitsArr.length === i + 1 ? '' : this.translateService.instant('others.comma_v3')),
			);
		} else {
			this.jobPost?.basic_details?.org_structure_units.forEach(unit =>
				this.formattedUnitsAndLevels?.push({
					unitName:
						(unit.translations && unit.translations?.[this.lang] && unit.translations?.[this.lang].name) ||
						unit.name,
					levelName: (unit.level as UnitLevel)?.name,
				}),
			);
		}
	}

	openOrgModal(): void {
		this.modalSchema = {
			isSubmitButtonShown: false,
			title: this.translateService.instant('man_power_plan.org_structure_name_details', {
				orgStructureName: this.getFieldTranslation.transform(this.jobPost?.basic_details?.org_structure),
			}),
			closeLabel: 'others.close',
		};
		this.activeModal = this.modal.open(this.orgModal);
	}
	closeModal(): void {
		this.activeModal?.close();
	}
}
