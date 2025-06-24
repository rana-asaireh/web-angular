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
				customValidator: (file: File): Observable<boolean> => this.validateUsersExcel(file),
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
					// handle errors if needed
				} else {
					this.toastService.show(this.translateService.instant('man_power_plan.bulk_import_success'), {
						classname: 'bg-success text-light',
					});
					this.modalService.close();
				}
			},
			error: (_: HttpErrorResponse) => {
				// handle error
			},
		});
	}

	validateUsersExcel(file: File): Observable<boolean> {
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
						first_name: values[1],
						last_name: values[2],
						email: values[3],
						mobile_number: values[4],
						job_title: values[5],
						roles: values[6]
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						admin_org_structures: values[7]
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						delegate: values[8],
						delegate_roles: values[9]
							?.toString()
							.split(',')
							.map((x: string) => x.trim()),
						not_specified: values[10] === 'TRUE' || values[10] === true,
						delegate_period_from: this.formatDate(values[11]),
						delegate_period_to: this.formatDate(values[12]),
					};

					// 🔴 Validation
					const requiredErrors: string[] = [];
					if (!user.first_name) {
						requiredErrors.push('first_name');
					}
					if (!user.last_name) {
						requiredErrors.push('last_name');
					}
					if (!user.email) {
						requiredErrors.push('email');
					}
					if (!user.roles?.length) {
						requiredErrors.push('roles');
					}
					if (!user.admin_org_structures?.length) {
						requiredErrors.push('admin_org_structures');
					}

					const hasDelegate = !!user.delegate;
					if (hasDelegate) {
						if (!user.delegate_roles?.length) {
							requiredErrors.push('delegate_roles');
						}
						if (user.not_specified !== true && user.not_specified !== false) {
							requiredErrors.push('not_specified');
						}
						if (!user.delegate_period_from) {
							requiredErrors.push('delegate_period_from');
						}
						if (user.not_specified === false && !user.delegate_period_to) {
							requiredErrors.push('delegate_period_to');
						}
					}

					if (requiredErrors.length) {
						this.toastService.show(
							this.translateService.instant(
								`Missing required fields: ${requiredErrors.join(', ')} in row ${index}`,
							),
							{ classname: 'bg-danger text-light' },
						);
						return;
					}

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
		if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
			return value;
		}
		try {
			return new Date(value).toISOString().split('T')[0];
		} catch {
			return null;
		}
	}
}
