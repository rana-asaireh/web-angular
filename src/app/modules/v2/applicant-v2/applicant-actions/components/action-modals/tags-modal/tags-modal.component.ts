import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { Tag } from '@shared/models/tag.model';
import { JobSeeker } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-candidate-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor(
		private tagsService: TagsService,
		private ref: ChangeDetectorRef,
		public currentUserService: CurrentUserService,
	) {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() jobSeekerData!: JobSeeker;
	@Input() formGroup = new FormGroup({});
	@Input() isDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.add_tags',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
		scrollable: false,
	};
	isEmployerSystem: boolean | undefined;
	employerUserAbilityToCreateTags: boolean | undefined;
	isEmployer: boolean | undefined;
	employerAbilityToCreateTags: boolean | undefined;
	tags: DynamicInput | undefined;

	ngOnInit(): void {
		this.initTagsInput();
		this.isEmployerSystem = this.currentUserService.isEmployerSystem();
		this.employerUserAbilityToCreateTags = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_CREATE_TAGS,
		);
	}

	initTagsInput(): void {
		this.tagsService.get().subscribe(tags => {
			// for merging system tags and job seeker tags into dropdown menu options
			// and to prevent duplication
			const tagsNames = new Set(tags.map((d: Tag) => d.name));
			const allTags: any = [...tags, ...this.jobSeekerData.tags.filter(d => !tagsNames.has(d.name))];
			this.tags = {
				key: 'tags',
				label: 'job_seeker.tags_label',
				value: '',
				placeholder: 'others.enter_v2',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				config: {
					multiple: true,
					addTag: true,
				},
				options: allTags.map((tag: Tag) => {
					return {
						_id: tag.name,
						option: tag.name,
					};
				}),
			};
			this.ref.detectChanges();
			this.formGroup.patchValue({ tags: this.jobSeekerData.tags.map(tag => tag.name) });
		});
	}

	autoTagsSearch(event: any): void {
		this.tagsService.get({ name: event?.data?.term }).subscribe(data => {
			if (this.tags?.options) {
				this.tags.options = data.map((tag: Tag) => {
					return {
						_id: tag.name,
						option: tag.name,
					};
				});
			}
		});
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
