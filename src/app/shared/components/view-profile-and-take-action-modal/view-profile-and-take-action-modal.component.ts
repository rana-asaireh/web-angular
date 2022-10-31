import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeeker } from '@shared/models/applicant';
import { ModalButton } from '@shared/models/job-action';
import { DownloadProfileService } from 'src/app/modules/admin/talent-acquisition/services/download-profile.service';

@Component({
	selector: 'hyr-view-profile-and-take-action-modal',
	templateUrl: './view-profile-and-take-action-modal.component.html',
	styleUrls: ['./view-profile-and-take-action-modal.component.scss'],
})
export class ViewProfileAndTakeActionModalComponent implements OnInit {
	@Input() profile!: JobSeeker;
	@Input() buttons?: ModalButton[];
	body?: string;

	constructor(public modal: NgbActiveModal, private downloadProfileService: DownloadProfileService) {}

	ngOnInit(): void {
		if (this.profile) {
			this.downloadProfileService.generatePdfTemplate(this.profile).subscribe((body: string) => {
				this.body = body;
			});
		}
	}
}
