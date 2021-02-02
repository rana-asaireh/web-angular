import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { HiringManagerDocs, OrgStructureDocs } from 'src/app/shared/models/org-structure';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-unit-submit',
	templateUrl: './org-unit-submit.component.html',
	styleUrls: ['./org-unit-submit.component.scss'],
})
export class OrgUnitSubmitComponent implements OnInit {
	modal: NgbActiveModal;
	form: NgForm | null = null;
	organizationList: OrgStructureDocs | null = null;
	hiringManagersList: HiringManagerDocs[] | null = null;
	parentUintList: any;
	loading = false;

	constructor(
		public activeModal: NgbActiveModal,
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private toastService: ToastService,
		private translate: TranslateService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.orgStructureService.getAll(1000).subscribe(
			data => {
				this.organizationList = data;
			},
			() => {},
		);
		this.orgStructureUnitsService.getHiringManager(1000).subscribe(
			data => {
				this.hiringManagersList = data;
			},
			() => {},
		);
	}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}

	formSubmitted(): void {}

	levelChanged(levelId: string | null): void {
		if (levelId) {
			this.orgStructureUnitsService.getParentLevelUnits(levelId).subscribe(
				data => {
					this.parentUintList = data;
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
				const formData = this.form.value;
				formData.hiring_managers = formData.hiringManagers || [];
				formData.approvers = formData.approvers || [];
				this.loading = true;
				this.orgStructureUnitsService.createUnit(formData).subscribe(() => {
					this.modal.close();
					this.toastService.show(this.translate.instant('settings.org_structure.unit.created_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.loading = false;
				});
			}
		}
	}
}
