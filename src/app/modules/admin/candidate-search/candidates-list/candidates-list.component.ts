import { combineLatest } from 'rxjs';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { JobSeeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-candidates-list',
	templateUrl: './candidates-list.component.html',
	styleUrls: ['./candidates-list.component.scss'],
})
export class CandidatesListComponent implements OnInit {
	candidates!: JobSeeker[];
	currency!: any;
	constructor(private candidateSearchService: CandidateSearchService) {}

	ngOnInit(): void {
		combineLatest([this.candidateSearchService.get(), this.candidateSearchService.getSiteSettings()]).subscribe(
			([candidates, settings]) => {
				this.candidates = candidates.docs;
				this.currency = settings?.default_currency;
			},
		);
	}

	filter(): void {}
}
