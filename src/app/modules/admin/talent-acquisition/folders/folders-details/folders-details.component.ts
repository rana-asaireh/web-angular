import { CandidateSearchComponent } from '../../candidate-search/candidate-search.component';
import { Folder } from '@shared/models/folder.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../../candidate-search/services/candidate-search.service';
import { ProcessFiltersService } from '../../candidate-search/candidates-list/process-filters.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-folders-details',
	templateUrl: './folders-details.component.html',
	styleUrls: ['./folders-details.component.scss'],
})
export class FoldersDetailsComponent extends CandidateSearchComponent implements OnInit {
	folderName = '';
	folderId = '';
	customParams = { folder: '' };

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		processFilterService: ProcessFiltersService,
		private route: ActivatedRoute,
		currentUserService: CurrentUserService,
	) {
		super(candidateSearchService, talentAcquisitionService, processFilterService, currentUserService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.folderId = this.route.snapshot.paramMap.get('id') || '';
		this.talentAcquisitionService.getFolderData(this.folderId).subscribe((data: Folder) => {
			this.folderName = data.name || '';
		});
		this.customParams.folder = this.folderId;
		// send the request with empty filters initially
		this.searchForCandidate();
	}

	reset(): void {
		this.customParams.folder = this.folderId;
		super.reset();
	}
}
