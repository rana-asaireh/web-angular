import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeeker } from '@shared/models/applicant';
import { Rating } from '@shared/models/ratings.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-rating-modal',
	templateUrl: './rating-modal.component.html',
	styleUrls: ['./rating-modal.component.scss'],
})
export class RatingModalComponent implements OnInit, OnChanges {
	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

	@Output() confirmRating = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.rate_candidate',
		type: 'submit',
		submitLabel: 'others.update',
		closeLabel: 'others.cancel',
	};
	formGroup = new FormGroup({});
	ratingValue = 0;
	comments: InputBase<string> = new TextArea({
		key: 'comments',
		label: 'talent_acquisition.comments',
		placeholder: 'others.enter_v2',
		config: {
			rows: 5,
		},
	});
	@Input() jobSeekerData!: JobSeeker;
	@Input() candidateRating!: Rating[];
	@Input() isLoading = false;
	ngOnInit(): void {
		this.formGroup.addControl('comments', this.inputsGenerator.generateFormControl(this.comments));

		// get my already added rating data
		this.getRatingData();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.candidateRating.currentValue) {
			this.getRatingData();
		}
	}

	getRatingData(): void {
		const ratingData = this.jobSeekerData.ratings.find((myRating: any) => {
			return myRating.by === this.currentUserService.getUserData().user._id;
		});
		if (ratingData) {
			this.ratingValue = ratingData.rating;
			this.formGroup.controls?.comments?.patchValue(ratingData?.comment);
		} else if (this.candidateRating) {
			const newRating = this.candidateRating.find((myRating: any) => {
				return myRating.by === this.currentUserService.getUserData().user._id;
			});
			if (newRating) {
				this.formGroup.controls?.comments?.patchValue(newRating?.comment);
				this.ratingValue = newRating.rating;
			}
		}
	}

	rateChanged($event: any): void {
		this.ratingValue = $event;
	}

	submitRating(): void {
		const ratingData = this.jobSeekerData.ratings.find((myRating: any) => {
			return myRating.by === this.currentUserService.getUserData().user._id;
		});
		if (ratingData) {
			ratingData.comment = this.formGroup.value?.comments;
			ratingData.rating = this.ratingValue;
			this.formGroup.controls?.comments?.patchValue(ratingData?.comment);
		}
		this.confirmRating.emit({ comment: this.formGroup.value?.comments, rating: this.ratingValue });
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
