import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { Tag } from '@shared/models/tag.model';
import { JobSeeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-candidate-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor(private inputsGeneratorService: InputsGeneratorService, private tagsService: TagsService) {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: JobSeeker;
	@Input() formGroup = new FormGroup({});
	@Input() isDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.create_tags',
		submitLabel: 'others.update',
		isSubmitButtonDisabled: this.isDisabled,
		closeLabel: 'others.cancel',
	};
	tags: InputBase<string> | undefined;

	ngOnInit(): void {
		this.initTagsInput();
	}

	initTagsInput(): void {
		this.tagsService.get().subscribe(tags => {
			// for merging system tags and job seeker tags into dropdown menu options
			// and to prevent duplication
			const tagsNames = new Set(tags.map((d: Tag) => d.name));
			const allTags: any = [...tags, ...this.jobSeekerData.tags.filter(d => !tagsNames.has(d.name))];

			this.tags = new Dropdown({
				key: 'tags',
				label: 'job_seeker.tags_label',
				value: '',
				placeholder: 'others.enter',
				validation: {
					required: true,
				},
				config: {
					multiple: true,
					isSearchable: true,
					addTag: true,
					canClearAll: false,
				},
				options: allTags.map((tag: Tag) => {
					return {
						_id: tag._id,
						key: tag.name,
						value: tag.name,
					};
				}),
			});

			this.formGroup.addControl('tags', this.inputsGeneratorService.generateFormControl(this.tags));
		});
	}

	autoTagsSearch(event: any): void {
		this.tagsService.get({ name: event?.data?.term }).subscribe(data => {
			if (this.tags?.options) {
				this.tags.options = data.map((tag: Tag) => {
					return {
						_id: tag._id,
						key: tag.name,
						value: tag.name,
					};
				});
			}
		});
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
