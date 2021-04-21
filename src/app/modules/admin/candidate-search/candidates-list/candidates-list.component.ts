import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';

@Component({
	selector: 'hyr-candidates-list',
	templateUrl: './candidates-list.component.html',
	styleUrls: ['./candidates-list.component.scss'],
})
export class CandidatesListComponent implements OnInit {
	constructor(private candidateSearchService: CandidateSearchService) {}

	ngOnInit(): void {
		this.candidateSearchService.get().subscribe(result => console.log(result));
	}
}
