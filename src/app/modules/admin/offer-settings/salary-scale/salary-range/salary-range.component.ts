import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { TableColumn, TableRow } from 'src/app/shared/models/table.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { SalaryScaleService } from '../service/salary-scale.service';
import { SalaryRangeService } from './salary-range.service';
import { SubmitSalaryRangeComponent } from './submit-salary-range/submit-salary-range.component';

@Component({
	selector: 'hyr-salary-range',
	templateUrl: './salary-range.component.html',
	styleUrls: ['./salary-range.component.scss'],
})
export class SalaryRangeComponent implements OnInit {
	columns: TableColumn[] = [];
	rows: TableRow[] = [];
	salaryRanges: any;
	constructor(
		private salaryScaleService: SalaryScaleService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.columns = result.map(level => {
				return {
					label: level.name,
				};
			});
			this.columns.push({
				label: this.translateService.instant('Range (USD)'),
			});
			this.columns.push({
				label: this.translateService.instant('Action'),
			});
		});

		this.salaryRangeService.getSalaryRanges().subscribe((salaryRanges: any) => {
			this.salaryRanges = salaryRanges;
			this.rows = salaryRanges.map((salaryRange: any) => {
				const rowData = [...salaryRange.units];
				rowData.push(salaryRange.range);
				rowData.push({
					DELETE: true,
				});
				rowData.push({
					ID: true,
					value: salaryRange._id,
				});
				rowData.push({
					EDIT: true,
				});
				return rowData;
			});
		});
	}

	openAddRangePopup(): void {
		const modalReference = this.modalService.open(SubmitSalaryRangeComponent, {
			size: 'lg',
		});
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	onEdit(row: TableRow): void {
		const modal = this.modalService.open(SubmitSalaryRangeComponent, { size: 'xl' });
		const salaryRange = this.salaryRanges.find((salaryRange: any) => {
			return salaryRange._id === (row.find(cell => cell.ID) || {}).value;
		});
		modal.componentInstance.salaryRange = salaryRange;
	}
	onDelete(row: TableRow) {
		const salaryRange = this.salaryRanges.find((salaryRange: any) => {
			return salaryRange._id === (row.find(cell => cell.ID) || {}).value;
		});
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.offer_settings.delete_salary_range',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.delete_salary_range_message',
		);
		modalReference.result.then(() => {
			this.salaryRangeService.delete(salaryRange._id).subscribe(() => {
				this.toastService.show('Deleted Successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		});
	}
}
