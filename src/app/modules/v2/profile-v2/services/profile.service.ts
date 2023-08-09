import { RegistrationForm } from '@shared/models/registration-form.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Profile } from '@shared/models/profile.model';
import { ActivatedRoute, Router } from '@angular/router';
import { downloadFile, isVideo, viewFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Injectable({
	providedIn: 'root',
})
export class ProfileService {
	constructor(private http: HttpClient, private filesService: FilesService, private sanitizer: DomSanitizer) {}

	profile(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}`).pipe(
			map((result: any) => {
				if (!result.custom_fields) {
					result.custom_fields = {};
				}
				return {
					...result,
					...JSON.parse(JSON.stringify(result.custom_fields)),
				};
			}),
		);
	}

	// submit skills modal data
	submitSkills(data: any): Observable<any> {
		data.skills.forEach((skill: any) => {
			skill.skill = skill.skill?.label || skill.skill;
		});
		return this.http.put(apiPaths.jobSeeker.submitSkills, data);
	}

	// submit professional information modal data
	submitProfessionalInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.professionalInformation, data);
	}

	// submit personal information modal data
	submitPersonalInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.personalInformation, data);
	}
	// submit general information modal data
	submitGeneralInformation(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.generalInformation, data);
	}

	// submit tags modal data
	submitTags(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitTags, data);
	}

	// submit certificates modal data
	submitCertificates(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitCertificates, data);
	}

	// submit education modal data
	submitEducation(data: { education_information: any[] }): Observable<any> {
		data.education_information = data.education_information.map((education: any) => {
			for (const [key, value] of Object.entries(education)) {
				if (education[key]?.year && education[key]?.month && education[key]?.day) {
					education[key] = yearMonthDay(value);
				}
			}
			return education;
		});
		return this.http.put(apiPaths.jobSeeker.educationInformation, data);
	}

	// submit work experiences modal data
	submitWorkExperiences(data: { work_experiences: any[] }): Observable<any> {
		data.work_experiences = data.work_experiences.map((experience: any) => {
			experience.start_date = yearMonthDay(experience.start_date);
			experience.end_date = yearMonthDay(experience.end_date);
			return experience;
		});
		return this.http.put(apiPaths.jobSeeker.workExperiences, data);
	}

	getProfileSchema(id: string): Observable<RegistrationForm> {
		return this.http.get(`${apiPaths.jobSeeker.profileSchema.replace('{id}', id)}`).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}

	submitSummary(data: string): Observable<Profile> {
		return this.http.put<Profile>(apiPaths.jobSeeker.summary, data).pipe(
			map(result => {
				return result;
			}),
		);
	}

	updateCustomField(data: any): Observable<any> {
		return this.http.patch(apiPaths.jobSeeker.updateCustomField, data);
	}

	careerFairEventSignup(id: string, data: { id: string; sections: [] }): Observable<{ message: string }> {
		return this.http.post<{ message: string }>(apiPaths.jobSeeker.careerFairEventSignup.replace('{id}', id), data);
	}

	downloadORViewFile(fileKey: string, route: ActivatedRoute, router: Router): void {
		const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!isVideo(fileKey)) {
			viewFile(fileUrl, fileKey, route, router);
		} else {
			downloadFile(fileUrl);
		}
	}
	getUserProfilePicture(profilePictureUrl: string): Observable<SafeUrl> {
		return this.filesService.getFile(profilePictureUrl).pipe(
			map(res => {
				const objectURL = URL.createObjectURL(res);
				return this.sanitizer.bypassSecurityTrustUrl(objectURL);
			}),
		);
	}
}
