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
import { ActivatedRoute } from '@angular/router';
import { ImportedUser, ImportUserError } from '@shared/models/user.model';
@Component({
	selector: 'hyr-import-users-modal',
	templateUrl: './import-users-modal.component.html',
	styleUrls: ['./import-users-modal.component.scss'],
})
export class ImportUsersModalComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	usersInput!: FileUpload;
	usersList: ImportedUser[] = [];
	errorsList: ImportUserError[] = [];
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
		this.usersService.importUsers(this.usersList).subscribe({
			next: (response: { errors?: ImportUserError[] }) => {
				if (response.errors?.length) {
					this.errorsList = response.errors;
				} else {
					this.toastService.showToastMessage({
						message: this.translateService.instant('settings.admin.users.users_import_success'),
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

	getValue = (cell: unknown): string => {
		return typeof cell === 'object' && cell && 'text' in cell ? (cell as any).text : (cell as string);
	};

	splitAndDeduplicateInput({ input }: { input: unknown }): string[] {
		const raw = typeof input === 'object' && input && 'text' in input ? (input as any).text : input;
		if (!raw) {
			return [];
		}

		return raw
			.toString()
			.split(',')
			.map((x: string) => x.trim())
			.filter(Boolean);
	}

	async readAndFillUsersFromSheet({ buffer }: { buffer: ArrayBuffer }): Promise<ImportedUser[]> {
		const workbook = new Excel.Workbook();
		await workbook.xlsx.load(buffer);
		const sheet = workbook.worksheets[0];
		const users: ImportedUser[] = [];

		sheet.eachRow((row: Excel.Row, index: number) => {
			if (index === 1) {
				return;
			} // skip header
			const values = row.values as unknown[];
			const user: ImportedUser = {
				first_name: this.getValue(values[1]),
				last_name: this.getValue(values[2]),
				email: this.getValue(values[3]),
				mobile_number: this.getValue(values[4]),
				job_title: this.getValue(values[5]),
				roles: this.splitAndDeduplicateInput({ input: values[6] }),
				admin_org_structures: this.splitAndDeduplicateInput({ input: values[7] }),
				delegate_to: this.getValue(values[8]),
				delegate_roles: this.splitAndDeduplicateInput({ input: values[9] }),
				not_specified: this.getValue(values[10]) === 'TRUE',
				delegate_period_from: this.getValue(values[11]),
				delegate_period_to: this.getValue(values[12]),
			};

			users.push(user);
		});

		return users;
	}

	parseExcelFile({ file }: { file: File }): Observable<boolean> {
		const subject = new Subject<boolean>();
		this.loading = true;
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
				this.loading = false;
			}
		};

		return subject.asObservable();
	}

	getFormattedErrorMessage({ error }: { error: ImportUserError }): string {
		const linePrefix = error.line !== undefined ? `#${error.line + 1}: ` : '';
		return `${linePrefix}${error.message || error.msg || ''}`;
	}
}
