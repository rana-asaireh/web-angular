import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Tag } from '@shared/models/tag.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData: any;
	loading = false;

	constructor(
		private profileService: ProfileService,
		private toastService: ToastService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {}

	reloadCurrentRoute(): void {
		window.location.reload();
	}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				this.loading = true;
				const adminTags = this.sectionData?.value
					?.filter((tag: Tag) => tag.created_by_employer)
					.map((item: Tag) => {
						return {
							name: item.name,
						};
					});

				this.formGroup.value.tags = this.formGroup.value.tags
					.map((item: any) => {
						return {
							name: item.label || item,
						};
					})
					.concat(adminTags);
				this.profileService.submitTags(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.tags_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.modal.close(true);
						this.reloadCurrentRoute();
					},
					() => (this.loading = false),
				);
			}
		}
	}
}
