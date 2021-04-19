import { Component, Input, OnInit, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant, ListItem } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-job-selected-stage',
	templateUrl: './my-job-selected-stage.component.html',
	styleUrls: ['./my-job-selected-stage.component.scss'],
})
export class MyJobSelectedStageComponent implements OnInit, AfterViewInit {
	@Input() jobItem!: Applicant;
	form: FormGroup = new FormGroup({});
	documentList: ListItem[] = [];
	stageActionId = '';
	showUploadBtn = false;

	constructor(private jobsService: JobsService, private toast: ToastService, private translate: TranslateService) {}

	ngOnInit(): void {
		this.getdocumentList();
	}

	ngAfterViewInit(): void {
		if (Object.keys(this.form.controls).length) {
			this.showUploadBtn = true;
		}
	}

	getdocumentList(): void {
		const action = this.jobItem.current_stage.actions.find(actionObj => {
			return actionObj.name === 'checklist_with_upload';
		});
		if (action && action.list) {
			this.stageActionId = action._id;
			this.documentList = action.list.filter(listItem => {
				return listItem.document;
			});
		} else {
			this.documentList = [];
		}
	}

	uploadDocument(applicationId: string, arr: any[]): void {
		this.jobsService.uploadDocument(applicationId, arr).subscribe(data => {
			this.toast.show(this.translate.instant('job_seeker.files_uploaded_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.jobItem = data;
			this.getdocumentList();
		});
	}

	uploadDocuments(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			const formValue = this.form.value;
			const documentArr = [];
			for (const key of Object.keys(formValue)) {
				documentArr.push({ stage_action: this.stageActionId, action_item: key, file_key: formValue[key] });
			}
			this.uploadDocument(this.jobItem._id, documentArr);
		}
	}

	fileUpdated(event: any): void {
		console.log(event);
	}

	fileRemoved(event: any): void {
		console.log(event);
	}
}
