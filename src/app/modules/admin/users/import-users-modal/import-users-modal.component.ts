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
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { ActivatedRoute } from '@angular/router';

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
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.usersInput = new FileUpload({
			key: 'users',
			type: 'file',
			label: '',
			config: {
				fileUploadType: 'drag',
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				icon: 'ri-file-excel-2-line',
				customValidator: (file: File): Observable<boolean> => this.parseExcelFile(file),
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
					this.toastService.show(this.translateService.instant('settings.admin.users.users_import_success'), {
						classname: 'bg-success text-light',
					});
					const queryParams = this.route.snapshot.queryParams;
					this.usersService.getUsersList({ ...queryParams }).subscribe();
					this.modalService.close();
				}
			},
			error: (err: HttpErrorResponse) => {
				this.errorsList = err?.error?.errors || [];
			},
		});
	}

	getValue = (cell: any) => (typeof cell === 'object' && cell?.text ? cell.text : cell);

	splitAndDeduplicateInput(input: any): string[] {
		const raw = typeof input === 'object' && input?.text ? input.text : input;
		if (!raw) {
			return [];
		}

		const items: string[] = raw
			.toString()
			.split(',')
			.map((x: string) => x.trim())
			.filter(Boolean);
		return items;
	}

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
						roles: this.splitAndDeduplicateInput(values[6]),
						admin_org_structures: this.splitAndDeduplicateInput(values[7]),
						delegate_to: this.getValue(values[8]),
						delegate_roles: this.splitAndDeduplicateInput(values[9]),
						not_specified: this.getValue(values[10]) === 'TRUE' || this.getValue(values[10]) === true,
						delegate_period_from: this.getValue(values[11]),
						delegate_period_to: this.getValue(values[12]),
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
}
