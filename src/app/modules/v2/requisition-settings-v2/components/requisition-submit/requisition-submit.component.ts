import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { REQUISITION_STRUCTURE_TYPE, Requisition } from '@shared/models/requisition.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { RequisitionsService } from '@v2/requisition-settings-v2/services/requisitions.service';

@Component({
	selector: 'hyr-requisition-submit',
	templateUrl: './requisition-submit.component.html',
	styleUrls: ['./requisition-submit.component.scss'],
})
export class RequisitionSubmitComponent implements OnInit {
	@Input() type!: string;
	@Input() pageTitle!: string;
	structureType!: string;
	isLoading = false;
	currentRequisition!: Requisition;
	formGroup = new FormGroup({});

	constructor(
		private activatedRoute: ActivatedRoute,
		private requisitionsService: RequisitionsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.structureType = this.activatedRoute.snapshot.params.structureType;
		this.loadData();
	}

	loadData(): void {
		this.isLoading = true;
		this.requisitionsService.get(this.type).subscribe(
			(data: Requisition) => {
				this.currentRequisition = data;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.isLoading = true;
		const formValue = this.formGroup.value;
		formValue.org_structure = this.structureType === REQUISITION_STRUCTURE_TYPE.ORG;
		formValue.final_approvers = formValue.levels;
		this.requisitionsService.update(this.type, formValue).subscribe(
			() => {
				this.toastService.show(this.translateService.instant('settings.requisitions.update_msg'), {
					classname: 'bg-success text-light',
				});
				this.location.back();
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
