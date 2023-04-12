import { Component, OnInit } from '@angular/core';
import { MultiEmployerService } from '../service/multi-employer..service';
import { EmployerList } from '@shared/models/employer.model';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';

@Component({
	selector: 'hyr-multi-employer-jobs',
	templateUrl: './multi-employer-jobs.component.html',
	styleUrls: ['./multi-employer-jobs.component.scss'],
})
export class MultiEmployerJobsComponent implements OnInit {
	constructor(private multiEmployerService: MultiEmployerService) {}
	data: EmployerList | undefined;
	EMPLOYER_ACTIONS = EMPLOYER_ACTIONS;
	ngOnInit(): void {
		this.getEmployersList();
	}
	getEmployersList(): void {
		this.multiEmployerService.getEmployersList().subscribe((data: EmployerList) => {
			this.data = data;
		});
	}

	takeAction({ employerId, action }: { employerId: string; action: string }): void {
		this.multiEmployerService.employerAction({ employerId, action }).subscribe(() => {
			this.getEmployersList();
		});
	}
}
