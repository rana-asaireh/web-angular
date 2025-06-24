import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { UsersService } from '../services/users.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { HttpErrorResponse } from '@angular/common/http';
import * as Excel from 'exceljs';
import { Subject, Observable } from 'rxjs';

@Component({
	selector: 'hyr-import-users-modal',
	templateUrl: './import-users-modal.component.html',
	styleUrls: ['./import-users-modal.component.scss'],
})
export class ImportUsersModalComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	usersInput!: FileUpload;
	usersList: any[] = [];
	errorsList: any[] = [];
	loading = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private usersService: UsersService,
		private toastService: ToastService,
		public modalService: NgbActiveModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.usersInput = new FileUpload({
			key: 'users',
			type: 'file',
			label: '',
			config: {
				fileUploadType: 'drag',
				accept: '.xlsx,.xls',
				customValidator: (file: File): Observable<boolean> => this.parseExcelFile(file),
				disabled: false,
			},
			validation: { required: true },
		});

		this.modalSchema = {
			title: 'talent_acquisition.import_users',
			submitLabel: 'others.done',
			type: 'submit',
			isHeaderWithBorder: true,
			withPadding: false,
		};

		this.form = this.inputsGenerator.generateFormGroup([this.usersInput]);
	}

	uploadUsers(): void {
		this.usersService.importUsers(this.usersList).subscribe({
			next: response => {
				if (response.errors?.length) {
					this.errorsList = response.errors;
				} else {
					this.toastService.show(this.translateService.instant('man_power_plan.bulk_import_success'), {
						classname: 'bg-success text-light',
					});
					this.modalService.close();
				}
			},
			error: (err: HttpErrorResponse) => {
				this.errorsList = err?.error?.errors || [];
				this.toastService.show(this.translateService.instant('shared.something_went_wrong'), {
					classname: 'bg-danger text-light',
				});
			},
		});
	}

	getValue = (cell: any) => (typeof cell === 'object' && cell?.text ? cell.text : cell);

	parseExcelFile(file: File): Observable<boolean> {
		const subject = new Subject<boolean>();
		this.loading = true;
		const reader = new FileReader();
		reader.readAsArrayBuffer(file);

		reader.onload = async () => {
			try {
				const workbook = new Excel.Workbook();
				await workbook.xlsx.load(reader.result as ArrayBuffer);
				const sheet = workbook.worksheets[0];
				const users: any[] = [];

				sheet.eachRow((row, index) => {
					if (index === 1) {
						return;
					} // Skip header

					const values = row.values as any[];
					const user = {
						first_name: this.getValue(values[1]),
						last_name: this.getValue(values[2]),
						email: this.getValue(values[3]),
						mobile_number: this.getValue(values[4]),
						job_title: this.getValue(values[5]),
						roles: this.getValue(values[6])
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						admin_org_structures: this.getValue(values[7])
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						delegate_to: this.getValue(values[8]),
						delegate_roles: this.getValue(values[9])
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						not_specified: this.getValue(values[10]) === 'TRUE' || this.getValue(values[10]) === true,
						delegate_period_from: this.formatDate(this.getValue(values[11])),
						delegate_period_to: this.formatDate(this.getValue(values[12])),
					};

					users.push(user);
				});

				this.usersList = users;
				subject.next(true);
			} catch (e) {
				this.toastService.show(this.translateService.instant('shared.something_went_wrong'), {
					classname: 'bg-danger text-light',
				});
				subject.next(false);
			} finally {
				this.loading = false;
			}
		};

		return subject.asObservable();
	}

	private formatDate(value: any): string | null {
		if (!value) {
			return null;
		}
		if (value instanceof Date) {
			return value.toISOString().split('T')[0];
		}
		if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
			return value;
		}
		try {
			return new Date(value).toISOString().split('T')[0];
		} catch {
			return null;
		}
	}
}
