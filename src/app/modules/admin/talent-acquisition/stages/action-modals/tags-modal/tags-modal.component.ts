import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-candidate-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() formGroup = new FormGroup({});
	@Input() isDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.create_tags',
		submitLabel: 'talent_acquisition.add',
		isSubmitButtonDisabled: this.isDisabled,
	};
	tags: InputBase<string> = new Dropdown({
		key: 'tags',
		label: 'job_seeker.tags_label',
		value: '',
		placeholder: 'job_seeker.tags_placeholder',
		validation: {
			required: true,
		},
		config: {
			multiple: true,
			isSearchable: true,
			addTag: true,
			canClearAll: false,
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('tags', this.inputsGeneratorService.generateFormControl(this.tags));
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
