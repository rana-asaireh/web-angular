import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPost } from '@shared/models/job-post-item.model';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { FilesService } from '@shared/services/files.service';
import { downloadFile } from '@shared/utilities/download-file';
import { UploadCvSubmitComponent } from 'src/app/modules/agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';

@Component({
	selector: 'hyr-nominated-candidate-item',
	templateUrl: './nominated-candidate-item.component.html',
	styleUrls: ['./nominated-candidate-item.component.scss'],
})
export class NominatedCandidateItemComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() jobPost!: JobPost;

	constructor(private filesService: FilesService, private modalService: NgbModal) {}

	ngOnInit(): void {}

	downloadCandidateCV(): void {
		const fileKey = this.nominatedCandidate.cvs[0].file;
		const fileName = `${this.nominatedCandidate.first_name}_${this.nominatedCandidate.last_name}_cv`;
		this.filesService.getFile(fileKey).subscribe(data => {
			downloadFile(fileName + '.' + fileKey.split('.')[1], data);
		});
	}

	openApplyToJobModal(): void {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { centered: true, size: 'xl' });
		modalReference.componentInstance.formValue = {
			first_name: this.nominatedCandidate.first_name,
			last_name: this.nominatedCandidate.last_name,
			mobile_number: this.nominatedCandidate.phone_number,
			email: this.nominatedCandidate.email,
			cv: this.nominatedCandidate.cvs[0].file,
		};
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}
