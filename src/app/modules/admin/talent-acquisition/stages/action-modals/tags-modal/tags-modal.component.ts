import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { Tag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-candidate-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor(private inputsGeneratorService: InputsGeneratorService, private tagsService: TagsService) {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() formGroup = new FormGroup({});
	@Input() isDisabled = false;
	tags: InputBase<string> | undefined;

	ngOnInit(): void {
		this.initTagsInput();
	}

	initTagsInput(): void {
		this.tagsService.get().subscribe(tags => {
			this.tags = new Dropdown({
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
				options: tags.map((tag: Tag) => {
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
}
