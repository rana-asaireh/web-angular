import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { SalaryRangesList, SalaryRange, SalaryScaleLevel } from 'src/app/shared/models/salary-scale.model';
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
	salaryRanges: SalaryRange[] = [];
	loading = false;
	levels: SalaryScaleLevel[] = [];
	constructor(
		private salaryScaleService: SalaryScaleService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result;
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

			this.loadSalaryRanges();
		});
	}

	loadSalaryRanges(): void {
		this.loading = true;
		this.salaryRangeService.getSalaryRanges().subscribe(
			(salaryRanges: SalaryRangesList) => {
				this.loading = false;
				this.salaryRanges = salaryRanges.docs;
				this.rows = this.salaryRanges.map((salaryRange: SalaryRange) => {
					return this.buildRow(salaryRange);
				});
			},
			() => {
				this.loading = false;
			},
		);
	}

	buildRow(salaryRange: SalaryRange): TableRow {
		const rowData: TableRow = [
			...this.levels.map((_, index) => {
				return { value: salaryRange.units[index]?.name };
			}),
		];
		rowData.push({
			value: `${salaryRange.range_from} - ${salaryRange.range_to}` || '',
		});
		rowData.push({
			DELETE: true,
		});
		rowData.push({
			value: salaryRange._id,
			HIDDEN: true,
		});
		rowData.push({
			EDIT: true,
		});
		return rowData;
	}

	openAddRangePopup(): void {
		const modalReference = this.modalService.open(SubmitSalaryRangeComponent, {
			size: 'lg',
		});
		modalReference.result.then(
			() => {
				modalReference.close();
				this.loadSalaryRanges();
			},
			() => {
				modalReference.close();
			},
		);
	}

	onEdit({ row, index }: { row: TableRow; index: number }): void {
		const modal = this.modalService.open(SubmitSalaryRangeComponent, { size: 'xl' });
		const salaryRange = this.getSalaryRangeFromRow(row);
		modal.componentInstance.salaryRange = salaryRange;
		modal.result.then(
			(editedSalaryRange: SalaryRange) => {
				this.rows.splice(index, 1, this.buildRow(editedSalaryRange));
				modal.close();
			},
			() => {
				modal.close();
			},
		);
	}

	getSalaryRangeFromRow(row: TableRow): SalaryRange | undefined {
		return this.salaryRanges.find((range: SalaryRange) => {
			return range._id === row.find(cell => cell.value === range._id)?.value;
		});
	}
	onDelete({ row, index }: { row: TableRow; index: number }): void {
		const salaryRange = this.getSalaryRangeFromRow(row);
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.offer_settings.delete_salary_range',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.delete_salary_range_message',
		);
		modalReference.result.then(
			() => {
				this.salaryRangeService.delete(salaryRange?._id).subscribe(() => {
					this.toastService.show('Deleted Successfully', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.rows.splice(index, 1);
				});
				modalReference.close();
			},
			() => {
				modalReference.close();
			},
		);
	}
}
