import { Component, OnInit } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { treeParser } from '../../../../../../shared/utilities/tree-parser';
import { ScaleLevel, ScaleUnit } from 'src/app/shared/models/salary-scale';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { combineLatest } from 'rxjs';
import { SalaryScaleUnitsSubmitComponent } from './salary-scale-units-submit/salary-scale-units-submit.component';

@Component({
	selector: 'hyr-salary-scale-units',
	templateUrl: './salary-scale-units.component.html',
	styleUrls: ['./salary-scale-units.component.scss'],
})
export class SalaryScaleUnitsComponent implements OnInit {
	levels: ScaleLevel[] | undefined;
	units: ScaleUnit[] | undefined;
	constructor(
		private salaryService: SalaryScaleService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadUnits();
	}

	loadUnits(): void {
		combineLatest([this.salaryService.getSalaryScaleLevels(), this.salaryService.getSalaryScaleUnits()]).subscribe(
			([levels, units]) => {
				this.levels = levels;
				this.units = treeParser(units);
			},
		);
	}

	onDelete(unit: ScaleUnit): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'settings.offer_settings.delete_unit_confirmation_header',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'settings.offer_settings.delete_unit_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.salaryService.deleteSalaryScaleUnits(unit._id).subscribe(() => {
					this.toastService.show(
						this.translate.instant('settings.offer_settings.unit.deleted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.loadUnits();
				});
			},
			() => {},
		);
	}
	openCreateModal(): void {
		const createModal = this.modalService.open(SalaryScaleUnitsSubmitComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		createModal.componentInstance.levels = this.levels;
		createModal.componentInstance.units = this.units;
		createModal.result.then(
			(result: any) => {
				if (result) {
					this.salaryService.createSalaryScaleUnits(result).subscribe(
						() => {
							this.toastService.show(this.translate.instant('settings.offer_settings.unit.created'), {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loadUnits();
						},
						() => {
							this.toastService.show(
								this.translate.instant('settings.offer_settings.unit.created_fail'),
								{
									classname: 'bg-danger text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						},
					);
				}
			},
			() => {},
		);
	}

	openUpdateModal(unit: any): void {
		console.log(unit);
		const createModal = this.modalService.open(SalaryScaleUnitsSubmitComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		createModal.componentInstance.levels = this.levels;
		createModal.componentInstance.units = this.units;
		createModal.componentInstance.selectedUnit = unit;
		createModal.result.then(
			(result: any) => {
				if (result) {
					console.log(result);
					this.salaryService.updateSalaryScaleUnits(unit._id, result).subscribe(
						() => {
							this.toastService.show(this.translate.instant('settings.offer_settings.unit.updated'), {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loadUnits();
						},
						() => {
							this.toastService.show(this.translate.instant('settings.offer_settings.unit.update_fail'), {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
						},
					);
				}
			},
			() => {},
		);
	}
}
