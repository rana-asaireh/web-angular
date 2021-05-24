import { JobSeeker } from '@shared/models/applicant';
import { Folder } from './../../../../../shared/models/folder.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from './../../services/talent-acquisition.service';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-folders-details',
	templateUrl: './folders-details.component.html',
	styleUrls: ['./folders-details.component.scss'],
})
export class FoldersDetailsComponent implements OnInit {
	folderJobseekers!: any;
	folderName = '';
	folderId = '';
	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.folderId = this.route.snapshot.paramMap.get('id') || '';
		this.loadFolderJobseekers();
	}

	loadFolderJobseekers(event?: any): void {
		this.talentAcquisitionService
			.getJobseekersInFolder(this.folderId, event?.page || '')
			.subscribe((result: any) => {
				// TODO: load folder name if empty
				// TODO: filters
				this.folderName = result?.docs?.length ? result?.docs[0].folder?.name : '';
				result.docs = result.docs?.reduce(
					(
						arr: { folder: Folder; job_seeker: JobSeeker }[],
						currentItem: { folder: Folder; job_seeker: JobSeeker },
					) => {
						currentItem.job_seeker.current_folder = currentItem.folder._id;
						arr.push(currentItem);
						return arr;
					},
					[],
				);
				this.folderJobseekers = result;
			});
	}
}
