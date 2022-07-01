import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';
import { EducationInformation } from '@shared/models/profile.model';
import { WorkExperience } from '@shared/models/work-experience.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-shared-approve-user-info',
	templateUrl: './shared-approve-user-info.component.html',
	styleUrls: ['./shared-approve-user-info.component.scss'],
})

export class SharedApproveUserInfoComponent implements OnInit {
	@Input() jobseeker!: JobSeeker
	jobseekerAge = 0;
	yearOfExperience = 0;
	lastEmployerName = '';
	lang = 'EN'

	constructor(private router: Router, private currentUserService: CurrentUserService){}
	
	ngOnInit(): void {
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.jobseekerAge = this.calculateAge(new Date (this.jobseeker.date_of_birth))
		this.yearOfExperience = this.calculateYearOfExperience()
	}
	

	navigateToUserDetailsPage(): void {
		this.router.navigate([`/admin/talent-acquisition/candidate-search/profile/${this.jobseeker._id}`])
	}

	calculateYearOfExperience() : number { 
		let totalDays = 0;
		let tempDaysLength = Number.MAX_VALUE;
		if(this.jobseeker.work_experiences.length) {
			this.jobseeker.work_experiences.forEach((workExperience: WorkExperience) => {
				if(workExperience.currently_working){
					this.lastEmployerName = workExperience.company
					totalDays += Math.abs((Date.now() - new Date(workExperience.start_date).getTime()) / (1000 * 60 * 60 * 24))
				} else {
					if(this.lastEmployerName === ''){
						const days = Math.abs((Date.now() - new Date(workExperience.start_date).getTime()) / (1000 * 60 * 60 * 24));
						if(days < tempDaysLength) {
							tempDaysLength = days;
							this.lastEmployerName = workExperience.company
						}
					}
					totalDays += Math.abs((new Date(workExperience.end_date).getTime() - new Date(workExperience.start_date).getTime()) / (1000 * 60 * 60 * 24))
				}
			})
		}
		console.log(Math.ceil(totalDays / 365))
		return Math.ceil(totalDays / 365);
	}


	calculateAge(dateOfBirth: Date): number {
		const diffMs = Date.now() - dateOfBirth.getTime();
		const ageDt = new Date(diffMs); 
		return Math.abs(ageDt.getUTCFullYear() - 1970);
	}


}
