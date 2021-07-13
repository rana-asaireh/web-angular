import {
	Component,
	OnInit,
	Output,
	EventEmitter,
	Input,
	OnChanges,
	SimpleChanges,
	ChangeDetectorRef,
} from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { FunctionalAreasService } from '../../../dropdown-values/functional-area/functional-areas.service';
import { SectorsService } from '../../../dropdown-values/sectors/sectors.service';

@Component({
	selector: 'hyr-job-templates-form',
	templateUrl: './job-templates-form.component.html',
	styleUrls: ['./job-templates-form.component.scss'],
})
export class JobTemplatesFormComponent implements OnInit, OnChanges {
	@Output() formSubmitted = new EventEmitter();
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() formValue: any;
	label = 'settings.admin.forms.create';

	title: InputBase<string> = new TextBox({
		key: 'title',
		type: 'text',
		label: 'settings.job_templates.title',
		validation: { required: true },
	});
	code: InputBase<string> = new TextBox({
		key: 'job_code',
		type: 'text',
		label: 'settings.job_templates.job_code',
		validation: { required: true },
	});
	functionalArea: InputBase<any> = new Dropdown({
		key: 'functional_area',
		value: '',
		label: 'job_seeker.functional_area',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	sector: InputBase<any> = new Dropdown({
		key: 'sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	jobRequirements: InputBase<string> = new TextArea({
		key: 'job_requirements',
		type: 'text',
		label: 'settings.job_templates.job_requirements',
		validation: { required: true },
	});
	jobDescription: InputBase<string> = new TextArea({
		key: 'job_description',
		type: 'text',
		label: 'settings.job_templates.job_description',
		validation: { required: true },
	});
	jobTitle: InputBase<string> = new TextBox({
		key: 'job_title',
		type: 'text',
		label: 'settings.job_templates.job_title',
		validation: { required: true },
	});

	constructor(
		private inputsService: InputsGeneratorService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private ref: ChangeDetectorRef,
	) {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.formValue.currentValue && this.sector.config && this.functionalArea.config) {
			this.sector = this.setupCurrentOption(
				{
					id: -1,
					key: changes.formValue.currentValue.sector._id,
					value: changes.formValue.currentValue.sector.job_post,
				},
				this.sector,
			);
			this.functionalArea = this.setupCurrentOption(
				{
					id: -1,
					key: changes.formValue.currentValue.functional_area._id,
					value: changes.formValue.currentValue.functional_area.job_post,
				},
				this.functionalArea,
			);

			this.ref.detectChanges();
			this.formGroup.patchValue({
				...changes.formValue.currentValue,
				sector: changes.formValue.currentValue.sector._id,
				functional_area: changes.formValue.currentValue.functional_area._id,
			});
			this.label = 'settings.admin.forms.edit';
		}
	}

	ngOnInit(): void {
		this.formGroup = this.inputsService.generateFormGroup([
			this.code,
			this.sector,
			this.functionalArea,
			this.jobRequirements,
			this.jobDescription,
			this.jobTitle,
			this.title,
		]);
		this.getFunctionalAreasList();
		this.getSectorsList();
	}

	onSubmit(): void {
		if (this.formGroup.valid) {
			this.formSubmitted.emit(this.formGroup.value);
		}
	}

	getFunctionalAreasList(searchQuery: any = ''): void {
		this.functionalAreasService
			.getFunctionalAreasList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe((data: any) => {
				this.setupDropDownOptions(data.docs, this.functionalArea);
			});
	}
	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	setupDropDownOptions(responseData: any[], input: InputBase): void {
		input.options?.splice(
			0,
			input.options.length,
			...responseData?.map((option: any, index: number) => {
				return {
					id: index,
					key: option._id,
					value: option.job_post || option.job_seeker,
				};
			}),
		);
	}
	get jobDescriptionField(): AbstractControl {
		return this.formGroup.controls.job_description;
	}

	get jobRequirementsField(): AbstractControl {
		return this.formGroup.controls.job_requirements;
	}
	valueChanged(value: string, field: AbstractControl): void {
		field.setValue(value);
	}
	getSectorsList(searchQuery: any = ''): void {
		this.sectorsService
			.getSectorsList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe((data: any) => {
				this.setupDropDownOptions(data.docs, this.sector);
			});
	}
}
