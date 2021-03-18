import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Jobseeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-rating-modal',
	templateUrl: './rating-modal.component.html',
	styleUrls: ['./rating-modal.component.scss'],
})
export class RatingModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

	@Output() confirmRating = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	formGroup = new FormGroup({});
	ratingValue = 0;
	comments: InputBase<string> = new TextArea({
		key: 'comments',
		label: 'talent_acquisition.comments',
		config: {
			rows: 5,
		},
	});
	@Input() jobSeekerData!: Jobseeker;

	ngOnInit(): void {
		this.formGroup.addControl('comments', this.inputsGenerator.generateFormControl(this.comments));

		// get my already added rating data
		this.getRatingData();
	}

	getRatingData(): void {
		const ratingData = this.jobSeekerData.ratings.find((myRating: any) => {
			return myRating.by === this.currentUserService.getUserData().user._id;
		});
		this.ratingValue = ratingData.rating;
		this.formGroup.controls.comments.patchValue(ratingData.comment);
		console.log(ratingData);
	}

	rateChanged($event: any): void {
		this.ratingValue = $event;
	}

	submitRating(): void {
		this.confirmRating.emit({ comments: this.formGroup.value?.comments, rating: this.ratingValue });
	}
}
