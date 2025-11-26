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
import { EXCEL_EXTENSIONS, FILE_UPLOAD_EXCEL_ACCEPT_VALUES } from '@shared/constants/inputs';
import { BulkUserPayload, ImportUserError } from '@shared/models/user.model';
import { objectWithoutNullableData } from '@shared/utilities/object';
@Component({
	selector: 'hyr-import-users-modal',
	templateUrl: './import-users-modal.component.html',
	styleUrls: ['./import-users-modal.component.scss'],
})
export class ImportUsersModalComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	usersInput!: FileUpload;
	usersList: BulkUserPayload[] = [];
	errorsList: ImportUserError[] = [];
	isLoading = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private usersService: UsersService,
		private toastService: ToastService,
		public modalService: NgbActiveModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initializeUsersInput();
		this.initializeModalSchemaAndForm();
		this.form = this.inputsGenerator.generateFormGroup([this.usersInput]);
	}

	initializeUsersInput(): void {
		this.usersInput = new FileUpload({
			key: 'users',
			type: 'file',
			label: '',
			config: {
				fileUploadType: 'drag',
				accept: FILE_UPLOAD_EXCEL_ACCEPT_VALUES,
				extensions: EXCEL_EXTENSIONS,
				icon: 'ri-file-excel-2-line',
				customValidator: (file: File): Observable<boolean> => this.parseExcelFile({ file }),
			},
			validation: { required: true },
		});
	}

	initializeModalSchemaAndForm(): void {
		this.modalSchema = {
			title: 'talent_acquisition.import_users',
			submitLabel: 'others.done',
			type: 'submit',
			isHeaderWithBorder: true,
			withPadding: false,
		};
	}

	importUsers(): void {
		this.isLoading = true;
		this.usersService.importUsers(this.usersList).subscribe({
			next: (response: { errors?: ImportUserError[] }) => {
				if (response.errors?.length) {
					this.errorsList = response.errors;
				} else {
					this.toastService.showToastMessage({
						message: this.translateService.instant('settings.admin.users.users_import_success'),
					});
					this.modalService.close({ isOnSubmitSuccess: true });
				}
			},
			error: (err: HttpErrorResponse) => {
				this.errorsList = err?.error?.errors || [];
				this.isLoading = false;
			},
			complete: () => {
				this.isLoading = false;
			},
		});
	}

	getValue = ({ cell }: { cell: unknown }): string | undefined => {
		if (!cell) {
			return;
		}
		return typeof cell === 'object' && cell && 'text' in cell ? (cell as any)?.text : (cell as string);
	};

	splitAndDeduplicateInput({ input }: { input: unknown }): string[] | undefined {
		const raw = typeof input === 'object' && input && 'text' in input ? (input as any)?.text : input;
		if (!raw) {
			return;
		}

		return raw
			.toString()
			.split(',')
			.map((item: string) => item.trim())
			.filter(Boolean);
	}

	async readAndFillUsersFromSheet({ buffer }: { buffer: ArrayBuffer }): Promise<BulkUserPayload[]> {
		const workbook = new Excel.Workbook();
		await workbook.xlsx.load(buffer);
		const sheet = workbook.worksheets[0];
		const users: BulkUserPayload[] = [];

		sheet.eachRow((row: Excel.Row, index: number) => {
			if (index === 1) {
				return;
			} // skip header
			const values = row.values as unknown[];

			// Destructure row values, skipping the first element (ExcelJS rows are 1-indexed, so values[0] is undefined)
			const [
				,
				first_name,
				last_name,
				email,
				employee_number,
				mobile_number,
				job_title,
				roles,
				admin_org_structures,
				delegate_to,
				delegate_roles,
				not_specified,
				delegate_period_from,
				delegate_period_to,
			] = values;

			const user: BulkUserPayload = {
				first_name: this.getValue({ cell: first_name }),
				last_name: this.getValue({ cell: last_name }),
				email: this.getValue({ cell: email }),
				mobile_number: this.getValue({ cell: mobile_number }),
				job_title: this.getValue({ cell: job_title }),
				roles: this.splitAndDeduplicateInput({ input: roles }),
				admin_org_structures: this.splitAndDeduplicateInput({ input: admin_org_structures }),
				employee_number: this.getValue({ cell: employee_number }),
				delegate_to: this.getValue({ cell: delegate_to }),
				delegate_roles: this.splitAndDeduplicateInput({ input: delegate_roles }),
				not_specified:
					typeof not_specified === 'boolean'
						? not_specified
						: String(this.getValue({ cell: not_specified }))?.toUpperCase() === 'TRUE',
				delegate_period_from: this.getValue({ cell: delegate_period_from }),
				delegate_period_to: this.getValue({ cell: delegate_period_to }),
			};

			users.push(objectWithoutNullableData(user));
		});

		return users;
	}

	parseExcelFile({ file }: { file: File }): Observable<boolean> {
		this.isLoading = true;
		const subject = new Subject<boolean>();
		const reader = new FileReader();
		reader.readAsArrayBuffer(file);

		reader.onload = async () => {
			try {
				const buffer = reader.result as ArrayBuffer;
				const users = await this.readAndFillUsersFromSheet({ buffer });
				this.usersList = users;
				subject.next(true);
			} catch (e) {
				subject.next(false);
			} finally {
				this.isLoading = false;
			}
		};

		return subject.asObservable();
	}

	getFormattedErrorMessage({ error }: { error: ImportUserError }): string {
		const linePrefix = error.line !== undefined ? `#${error.line + 1}: ` : '';
		return `${linePrefix}${error.message || error.msg || ''}`;
	}

	clearErrors(): void {
		this.errorsList = [];
	}
}
