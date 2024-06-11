import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';

@Component({
	selector: 'hyr-nomination-form',
	templateUrl: './nomination-form.component.html',
	styleUrls: ['./nomination-form.component.scss'],
})
export class NominationFormComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() uploadStarted = new EventEmitter<any>();
	@Output() fileUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateRemoved = new EventEmitter();
	schemas = this.jobsV2Service.nominationInputs();

	constructor(private inputsGeneratorService: InputsGeneratorService, private jobsV2Service: JobsV2Service) {}

	ngOnInit(): void {
		if (!Object.keys(this.formGroup.controls).length) {
			const group = this.schemas.reduce((acc, section) => {
				return [...section.sectionInputs, ...acc];
			}, [] as InputBase[]);

			this.formGroup = this.inputsGeneratorService.generateFormGroup(group);
		}
		this.initFormValues();
	}

	initFormValues(): void {
		this.schemas.forEach(section => {
			section.sectionInputs.forEach((item: InputBase) => {
				item.value = this.nominatedCandidate?.[item.key];
				this.formGroup.controls?.[item.key].patchValue(this.nominatedCandidate?.[item.key]);
				if (item.key === 'email' && this.nominatedCandidate?.invited) {
					item.config = { ...item.config, isDisabled: true };
				}
			});
		});
	}
}
