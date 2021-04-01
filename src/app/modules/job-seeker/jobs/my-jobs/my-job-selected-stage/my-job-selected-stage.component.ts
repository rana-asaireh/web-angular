import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant, ListItem } from '@shared/models/applicant';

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
	showForm = true;
	response = false;

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.getdocumentList();
	}

	getdocumentList(): void {
		const action = this.jobItem.current_stage.actions.find(actionObj => {
			return actionObj.name === 'checklist_with_upload';
		});
		if (action && action.list) {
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

	uploadDocuments(): void {
		console.log(this.form.value);
		// this.form.reset();
		// this.showForm = false;
	}
}
