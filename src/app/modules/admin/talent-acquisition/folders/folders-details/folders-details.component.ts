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
	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		const id = this.route.snapshot.paramMap.get('id') || '';
		this.talentAcquisitionService.getJobseekersInFolder(id, {}).subscribe((result: any) => {
			// TODO: load folder name if empty
			// TODO: filters
			// TODO: remove jobseeker from folder
			this.folderName = result?.docs?.length ? result?.docs[0].folder?.name : '';
			this.folderJobseekers = result;
		});
	}
}
