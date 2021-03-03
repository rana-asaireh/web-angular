import { ToastService } from './../../../../../../shared/services/toast/toast.service';
import { ProfileService } from './../../../services/profile.service';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
	selector: 'hyr-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData: any[] = [];
	constructor(
		private profileService: ProfileService,
		private toastService: ToastService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				this.formGroup.value.tags = this.formGroup.value.tags.map((item: any) => {
					return {
						name: item.label || item,
					};
				});
				this.profileService.submitTags(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.tags_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.modal.close(true);
					},
					(error: HttpErrorResponse) => {
						this.toastService.show(error.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
				);
			}
		}
	}
}
