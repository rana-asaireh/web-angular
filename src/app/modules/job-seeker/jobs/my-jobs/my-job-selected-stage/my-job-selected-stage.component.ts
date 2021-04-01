import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant, ListItem } from '@shared/models/applicant';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-job-selected-stage',
	templateUrl: './my-job-selected-stage.component.html',
	styleUrls: ['./my-job-selected-stage.component.scss'],
})
export class MyJobSelectedStageComponent implements OnInit {
	@Input() jobItem!: Applicant;
	form: FormGroup = new FormGroup({});
	documentList: ListItem[] = [];
	documentInputs: InputBase<string>[] = [];
	stageActionId = '';
	showForm = false;

	constructor(private inputsGenerator: InputsGeneratorService, private jobsService: JobsService) {}

	ngOnInit(): void {
		this.getdocumentList();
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
		for (const documentItem of this.documentList) {
			const document: InputBase<string> = new FileUpload({
				key: documentItem._id,
				label: '',
				value: '',
				config: {
					hideTopLabel: true,
					accept: 'pdf/*',
					icon: 'upload_file',
					classes: 'text-primary fs-40',
					bg: '#ffffff',
					fileMaxSize: 3,
					mainHint: documentItem.name,
				},
				validation: { required: true },
			});
			this.form.addControl(documentItem._id, this.inputsGenerator.generateFormControl(document));
			this.documentInputs.push(document);
		}
	}

	uploadDocument(
		applicationId: string,
		stageAction: string,
		actionItem: string,
		fileKey: string,
		retry: { count: number },
	): void {
		if (!retry.count) {
			return;
		}
		const data = {
			stage_action: stageAction,
			action_item: actionItem,
			file_key: fileKey,
		};
		this.jobsService.uploadDocument(applicationId, data).subscribe(
			res => {
				console.log(fileKey);
				console.log(res);
				this.jobItem = res;
				retry.count = 0;
			},
			() => {
				retry.count = retry.count - 1;
				this.uploadDocument(applicationId, stageAction, actionItem, fileKey, retry);
			},
		);
	}

	uploadDocuments(): void {
		const formValue = this.form.value;
		console.log(formValue);
		for (const key of Object.keys(formValue)) {
			this.uploadDocument(this.jobItem._id, this.stageActionId, key, formValue[key], { count: 2 });
		}
		// this.form.reset();
		// this.showForm = false;
	}
}
