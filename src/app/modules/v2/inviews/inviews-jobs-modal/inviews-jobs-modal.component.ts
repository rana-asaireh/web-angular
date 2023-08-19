import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES, WILD_SLIDER } from '@shared/constants/inputs';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { BigFiveMapper, calculationResult } from '@shared/models/inviews.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InviewsService } from '@v2/inviews/services/inviews.service';

@Component({
	selector: 'hyr-inviews-jobs-modal',
	templateUrl: './inviews-jobs-modal.component.html',
	styleUrls: ['./inviews-jobs-modal.component.scss'],
})
export class InviewsJobsModalComponent implements OnInit {
	@Input() apiLink = '';
	@Input() formGroup = new FormGroup({});
	@Input() formInitialValue!: any;
	language = '';
	jobTitle: DynamicInput = {
		key: 'title',
		label: 'man_power_plan.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	agreeableness: DynamicInput = {
		key: 'agreeableness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	conscientiousness: DynamicInput = {
		key: 'conscientiousness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	extroversion: DynamicInput = {
		key: 'extroversion',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	neuroticism: DynamicInput = {
		key: 'neuroticism',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	openness: DynamicInput = {
		key: 'openness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	bigFive: BigFiveMapper | undefined;
	calculation!: calculationResult;
	INVIEWS_LEVEL = INVIEWS_LEVEL;

	constructor(
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		public inviewsService: InviewsService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.addCultureFitControls();
		this.loadWebsiteSettings();
		this.formGroup.patchValue(this.formInitialValue);
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(() => {
			this.loadInviewsBigFiveMapping();
		});
	}

	addCultureFitControls(): void {
		this.formGroup.addControl('attention_for_detail', new FormControl());
		this.formGroup.addControl('competition', new FormControl());
		this.formGroup.addControl('innovation', new FormControl());
		this.formGroup.addControl('outcome_orientation', new FormControl());
		this.formGroup.addControl('stability', new FormControl());
		this.formGroup.addControl('supportiveness', new FormControl());
		this.formGroup.addControl('team_orientation', new FormControl());
	}

	get values() {
		return this.formGroup.value;
	}

	loadInviewsBigFiveMapping(): void {
		this.inviewsService.getBigFiveMapping().subscribe(data => {
			this.bigFive = data;
			this.calculateCultureFitsOnChange();
		});
	}

	calculateCultureFitsOnChange(): void {
		if (this.bigFive) {
			this.calculation = this.inviewsService.calculateCultureFits(
				this.values.agreeableness,
				this.values.conscientiousness,
				this.values.neuroticism,
				this.values.extroversion,
				this.values.openness,
				this.bigFive,
			);
		}
	}
	cancel(): void {
		this.formGroup.reset();
		this.formGroup.disable();
		this.activeModal.dismiss();
	}
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.formGroup.patchValue({
				attention_for_detail: this.calculation.attention_for_detail,
				competition: this.calculation.competition,
				innovation: this.calculation.innovation,
				outcome_orientation: this.calculation.outcome_orientation,
				stability: this.calculation.stability,
				supportiveness: this.calculation.supportiveness,
				team_orientation: this.calculation.team_orientation,
			});
			this.activeModal.close(this.formGroup?.value?.title);
		}
	}
}
