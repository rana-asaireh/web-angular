import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { Tag } from '@shared/models/tag.model';
import { JobSeeker } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-candidate-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private tagsService: TagsService,
		public currentUserService: CurrentUserService,
	) {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: JobSeeker;
	@Input() formGroup = new FormGroup({});
	@Input() isDisabled = false;
	tags: InputBase<string> | undefined;
	isEmployerSystem: boolean | undefined;
	employerUserAbilityToCreateTags: boolean | undefined;

	ngOnInit(): void {
		this.initTagsInput();
		this.isEmployerSystem = this.currentUserService.isEmployerSystem();
		this.employerUserAbilityToCreateTags =
			this.currentUserService.getUserData().user.employer_info?.ability_to_create_tags ||
			this.currentUserService.getUserData().user.employer?.employer_info?.ability_to_create_tags;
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
}
