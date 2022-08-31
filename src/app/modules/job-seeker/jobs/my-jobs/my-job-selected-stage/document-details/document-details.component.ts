import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Detail, ListItem } from '@shared/models/applicant';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { DOC_EXTENSIONS, IMAGE_EXTENSIONS, PDF_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-document-details',
	templateUrl: './document-details.component.html',
	styleUrls: ['./document-details.component.scss'],
})
export class DocumentDetailsComponent implements OnInit {
	@Input() document!: ListItem;
	@Input() form: FormGroup = new FormGroup({});
	@Output() fileUpdated: EventEmitter<any> = new EventEmitter();
	@Output() fileRemoved: EventEmitter<any> = new EventEmitter();
	status!: Detail;
	documentInput!: InputBase<string>;

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.status = this.document.details[0];
		if (
			(!this.status.document && !this.status.response) ||
			(this.status.response && !this.status.response.accepted)
		) {
			this.documentInput = new FileUpload({
				key: this.document._id,
				label: '',
				value: '',
				config: {
					hideTopLabel: true,
					accept: '.pdf, image/*, .doc, .docx',
					extensions: [...PDF_EXTENSIONS, ...IMAGE_EXTENSIONS, ...DOC_EXTENSIONS],
					icon: 'upload_file',
					classes: 'text-primary fs-25',
					bg: '#ffffff',
				},
				validation: { required: true },
			});
			this.form.addControl(this.document._id, this.inputsGenerator.generateFormControl(this.documentInput));
		}
	}
}
