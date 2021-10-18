import { TagsService } from '../services/tags.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Tag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-tags-form',
	templateUrl: './tags-form.component.html',
	styleUrls: ['./tags-form.component.scss'],
})
export class TagsFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() sectionData: any;
	@Input() isJobseeker = false;
	tags: InputBase<string> = new Dropdown({
		key: 'tags',
		label: 'job_seeker.tags_label',
		value: '',
		placeholder: 'job_seeker.tags_placeholder',
		validation: {
			required: true,
		},
		options: [
			{ id: 1, key: 'nationalities', value: 'nationalities' },
			{ id: 1, key: 'nationality', value: 'nationality' },
			{ id: 1, key: 'gender', value: 'gender' },
			{ id: 1, key: 'age', value: 'age' },
			{ id: 1, key: 'birthday', value: 'birthday' },
		],
		config: {
			multiple: true,
			isSearchable: true,
			addTag: true,
			canClearAll: false,
		},
	});
	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private tagsService: TagsService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('tags', this.inputsGeneratorService.generateFormControl(this.tags));
		this.tagsService.get().subscribe((result: Tag[]) => {
			this.tags.options = result.map((item: Tag, index: number) => {
				return {
					id: index,
					key: item.name,
					value: item.name,
				};
			});
		});
		this.ref.detectChanges();
		if (this.sectionData?.value) {
			this.formGroup
				.get('tags')
				?.patchValue(
					this.sectionData.value
						.filter((item: Tag) => !item?.created_by_employer)
						.map((item: any) => item.name),
				);
		}
	}
}
