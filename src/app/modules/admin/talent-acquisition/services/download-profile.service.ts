import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { combineLatest, Observable, of } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { JobSeeker } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';
import { Tag } from '@shared/models/tag.model';
import { ThemeService } from '../../settings/theme/theme.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { AuthService } from 'src/app/modules/auth/auth.service';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class DownloadProfileService {
	isShowResidencyIdEnabled = false;

	constructor(
		private http: HttpClient,
		private translate: TranslateService,
		private themeService: ThemeService,
		private authService: AuthService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.isShowResidencyIdEnabled = this.websiteSettingsService.getWebsiteSettings().show_residency_id;
	}

	getLanguages(jobSeeker: JobSeeker): string {
		const currentLang = this.translate.currentLang.toUpperCase();
		return jobSeeker.languages
			?.map((language: any) => {
				return language.language.translations?.[currentLang].job_seeker;
			})
			.join(', ');
	}
	getTags(jobSeeker: JobSeeker): any {
		return jobSeeker.tags
			.map((tag: Tag) => {
				return tag.name;
			})
			.join(', ');
	}
	getExperiences(jobSeeker: JobSeeker): any {
		const translate = this.translate;
		const currentLang = this.translate.currentLang.toUpperCase();
		return jobSeeker.work_experiences
			?.map((workExperience: any) => {
				const section = Object.keys(workExperience)
					?.map((fieldKey: any) => {
						if (fieldKey === '_id') {
							return;
						}
						let fieldValue = '';
						if (workExperience[fieldKey]?._id) {
							fieldValue =
								workExperience[fieldKey]?.translations?.[currentLang]?.job_seeker ||
								workExperience[fieldKey]?.job_seeker;
						} else if (Array.isArray(workExperience[fieldKey])) {
							fieldValue = workExperience[fieldKey].join(', ');
						} else if (
							typeof workExperience[fieldKey] === 'string' &&
							workExperience[fieldKey]?.endsWith('T00:00:00.000Z')
						) {
							fieldValue = workExperience[fieldKey]?.replace('T00:00:00.000Z', '');
						} else if (
							typeof workExperience[fieldKey] === 'string' &&
							(workExperience[fieldKey]?.endsWith('.pdf') ||
								workExperience[fieldKey]?.endsWith('.jpeg') ||
								workExperience[fieldKey]?.endsWith('.jpg') ||
								workExperience[fieldKey]?.endsWith('.png'))
						) {
							fieldValue = '';
						} else {
							fieldValue = workExperience[fieldKey];
						}

						return `<div class="section-item ${fieldValue ? '' : 'd-none'}">
                        <label>
                        ${translate.instant('fields_list.' + fieldKey)}
                        </label>
                        <p> ${yearMonthDay(fieldValue)}</p>
                    </div>`;
					})
					.join(' ');
				return '<section>' + section + '</section>';
			})
			.join(' ');
	}
	getEducations(jobSeeker: JobSeeker): any {
		const translate = this.translate;
		const currentLang = this.translate.currentLang.toUpperCase();
		return jobSeeker.education_information
			.map((education: any) => {
				const section = Object.keys(education)
					?.map((fieldKey: any) => {
						if (fieldKey === '_id') {
							return;
						}
						let fieldValue = '';
						if (education[fieldKey]?._id) {
							fieldValue = education[fieldKey]?.translations[currentLang]?.job_seeker;
						} else if (Array.isArray(education[fieldKey])) {
							fieldValue = education[fieldKey].join(', ');
						} else if (
							typeof education[fieldKey] === 'string' &&
							education[fieldKey]?.endsWith('T00:00:00.000Z')
						) {
							fieldValue = education[fieldKey]?.replace('T00:00:00.000Z', '');
						} else if (
							typeof education[fieldKey] === 'string' &&
							(education[fieldKey]?.endsWith('.pdf') ||
								education[fieldKey]?.endsWith('.jpeg') ||
								education[fieldKey]?.endsWith('.jpg') ||
								education[fieldKey]?.endsWith('.png'))
						) {
							fieldValue = '';
						} else {
							fieldValue = education[fieldKey];
						}

						return `<div class="section-item ${fieldValue ? '' : 'd-none'}">
                        <label>
                        ${translate.instant('fields_list.' + fieldKey)}
                        </label>
                        <p> ${fieldValue}</p>
                    </div>`;
					})
					.join(' ');

				return '<section>' + section + '</section>';
			})
			.join(' ');
	}
	getCertificates(jobSeeker: JobSeeker): any {
		const translate = this.translate;
		const currentLang = this.translate.currentLang.toUpperCase();
		return jobSeeker.certificates
			.map((certificate: any) => {
				const section = Object.keys(certificate)
					?.map((fieldKey: any) => {
						if (fieldKey === '_id') {
							return;
						}
						let fieldValue = '';
						if (certificate[fieldKey]?._id) {
							fieldValue = certificate[fieldKey]?.translations[currentLang]?.job_seeker;
						} else if (Array.isArray(certificate[fieldKey])) {
							fieldValue = certificate[fieldKey].join(', ');
						} else if (
							typeof certificate[fieldKey] === 'string' &&
							String(certificate[fieldKey]).endsWith('T00:00:00.000Z')
						) {
							fieldValue = certificate[fieldKey].replace('T00:00:00.000Z', '');
						} else if (
							typeof certificate[fieldKey] === 'string' &&
							(certificate[fieldKey]?.endsWith('.pdf') ||
								certificate[fieldKey]?.endsWith('.jpeg') ||
								certificate[fieldKey]?.endsWith('.jpg') ||
								certificate[fieldKey]?.endsWith('.png'))
						) {
							fieldValue = '';
						} else {
							fieldValue = certificate[fieldKey];
						}

						return `<div class="section-item ${fieldValue ? '' : 'd-none'}">
                        <label>
                        ${translate.instant('fields_list.' + fieldKey)}
                        </label>
                        <p> ${fieldValue}</p>
                    </div>`;
					})
					.join(' ');

				return '<section>' + section + '</section>';
			})
			.join(' ');
	}
	getSkills(jobSeeker: JobSeeker): any {
		const translate = this.translate;
		const currentLang = this.translate.currentLang.toUpperCase();
		return jobSeeker.skills
			?.map((skill: any) => {
				return (
					'<p>' +
					skill?.skill?.translations?.[currentLang].job_seeker +
					' - ' +
					translate.instant('fields_list.' + skill?.level) +
					'</p>'
				);
			})
			.join('  ');
	}
	getCustomFields(jobSeeker: JobSeeker, registrationForm: RegistrationForm | null): any {
		if (!jobSeeker.custom_fields || !jobSeeker.registration_form) {
			return '';
		}
		const labels = {};
		if (registrationForm) {
			registrationForm.steps.forEach((step: RegistrationFormStep) => {
				step.sections.forEach((section: RegistrationFormSection) => {
					section.fields.forEach((field: DynamicInput) => {
						labels[field.key] = field.label;
					});
				});
			});
		}
		const translate = this.translate;
		const currentLang = this.translate.currentLang.toUpperCase();
		const comma = this.translate.instant('others.comma_v4');

		return Object.keys(jobSeeker?.custom_fields || {})
			?.map((fieldKey: any) => {
				let customFieldValue = '';
				if (jobSeeker?.custom_fields[fieldKey]?._id) {
					customFieldValue = jobSeeker?.custom_fields[fieldKey]?.translations[currentLang]?.job_seeker;
				} else if (Array.isArray(jobSeeker?.custom_fields[fieldKey])) {
					jobSeeker?.custom_fields[fieldKey].forEach((field: any) => {
						for (const [key, value] of Object.entries(field)) {
							const translatedKey = translate.instant('fields_list.' + key);
							if (Array.isArray(value)) {
								const generatedValue = value
									.map(item => item?.translations?.[currentLang]?.job_seeker || item.job_seeker)
									?.join(comma);
								customFieldValue += `${translatedKey}<br/>${generatedValue} <br/><br/>`;
							} else if (key === 'current_country_of_residence') {
								const country =
									jobSeeker?.current_country_of_residence?.translations?.[currentLang].job_seeker;
								if (country) {
									customFieldValue += `${translatedKey}<br/>${country} <br/><br/>`;
								}
							} else if (key === 'current_city_of_residence') {
								const city =
									jobSeeker?.current_city_of_residence?.translations?.[currentLang].job_seeker;
								if (city) {
									customFieldValue += `${translatedKey}<br/>${city} <br/><br/>`;
								}
							} else if (key === 'skills') {
								customFieldValue += this.getSkills(jobSeeker);
							} else if (key === 'certificates') {
								customFieldValue += this.getCertificates(jobSeeker);
							} else if (key === 'education_information') {
								customFieldValue += this.getEducations(jobSeeker);
							} else if (key === 'work_experiences') {
								customFieldValue += this.getExperiences(jobSeeker);
							} else if (key === 'tags') {
								customFieldValue += this.getTags(jobSeeker);
							} else if (key === 'languages') {
								customFieldValue += this.getLanguages(jobSeeker);
							} else {
								if (value) {
									customFieldValue += `${translatedKey}<br/>${value} <br/><br/>`;
								}
							}
						}
					});
				} else if (
					typeof jobSeeker?.custom_fields[fieldKey] === 'string' &&
					jobSeeker?.custom_fields[fieldKey]?.endsWith('T00:00:00.000Z')
				) {
					customFieldValue = customFieldValue[fieldKey]?.replace('T00:00:00.000Z', '');
				} else if (
					typeof jobSeeker?.custom_fields[fieldKey] === 'string' &&
					(customFieldValue[fieldKey]?.endsWith('.pdf') ||
						customFieldValue[fieldKey]?.endsWith('.jpeg') ||
						customFieldValue[fieldKey]?.endsWith('.jpg') ||
						customFieldValue[fieldKey]?.endsWith('.png'))
				) {
					customFieldValue = '';
				} else {
					customFieldValue = jobSeeker?.custom_fields[fieldKey];
				}
				return `<div class="section-item ${customFieldValue ? '' : 'd-none'}">
                            <label>
                            ${translate.instant('fields_list.' + (labels[fieldKey] || fieldKey))}
                            </label>
                            <p> ${customFieldValue}</p>
                        </div>`;
			})
			.join(' ');
	}

	generatePdfTemplate(jobSeeker: JobSeeker): Observable<string> {
		return new Observable(subscribe => {
			let logo = '';
			const registrationFormId = (jobSeeker.registration_form as any) as string;
			combineLatest([this.themeService.themeObservable$, this.getRegistrationForm(registrationFormId)]).subscribe(
				([theme, registrationForm]) => {
					const translate = this.translate;
					const currentLang = this.translate.currentLang.toUpperCase();
					const comma = translate.instant('others.comma_v2');
					if (theme && theme.logo) {
						logo = apiPaths.files.getFile.replace(
							'{file_key}',
							encodeURIComponent(theme.logo?.translations?.[currentLang] || theme?.logo?.logo),
						);
					}
					const pdfTemplate = `<html lang="en">
        <head>
            <title>${jobSeeker.full_name}</title>
            <style>
                body {
                    margin: 35px;
                }
                .d-block {
          display: block;
        
          -webkit-flex-wrap: wrap;
                    flex-wrap: wrap;
                }
                .flex-column {
                    flex-direction: column;
                }
                .flex-row {
                    flex-direction: row!important;
                }
                .justify-content-between{
                    justify-content: space-between;
                }
                .w-100 {
                    width: 100%;
                }
                .mt-5 {
                    margin-top: 5px;
                }
                .mx-10 {
                    margin-right: 10px;
                    margin-left: 10px;
                }
                .section-body {
                    margin-top: 20px;
                    min-height: 50px;
                }
                .section-body h2 {
                    padding-bottom: 5px;
                   border-bottom: 1px solid silver;
                }
                .align-items-center {
                  align-items: center;
                }
                .section-body div {
                    -webkit-flex-wrap: wrap;
                    justify-content: space-between;
        
                }
                .section-item {
        display: inline-block;
          -webkit-flex-wrap: wrap;
                    flex-direction: column;
                    margin-right: 10px;
                    margin-top: 6px;
                    padding: 10px;
                    width: 300px;
                    background: #fafafaa3;
                    box-sizing: border-box;
                    break-inside: avoid!important;
                }
              section {
        display: block;
          -webkit-flex-wrap: wrap;
                    flex-wrap: wrap;
                    background: #fafafaa3;
                    margin-bottom: 10px;
        
                }
                p {
                padding: 1px 0;
                margin: 4px 0;
                }
                .section-item label {
                font-weight: bold;
                word-break: break-all;
                }
                .main-container {
                    color: #ffff;
                    padding: 10px 15px;
                }
                .d-inline-block {
                 display: inline-block;
                }
                .d-none {
                 display: none!important;
                }
                * {
                    overflow-wrap: break-word;
                    font-family: "Loew Next Arabic";
        
                }
                h2, h6 {
                    margin: 4px 0;
                }
        
            </style>
        </head>
        <body class="${translate.currentLang}">
            <div class="d-block flex-column w-100">
                <img src="${logo}" alt="profile-pic" style="max-width: 150px; max-height: 150px;margin-bottom: 15px">
                <div class="align-items-center main-container" style="background-color: ${document.documentElement.style.getPropertyValue(
					'--primary',
				)}">
                    <img class="d-inline-block ${
						jobSeeker.profile_picture ? '' : 'd-none'
					}" src="${apiPaths.files.getFile.replace(
						'{file_key}',
						jobSeeker.profile_picture,
					)}" alt="profile-pic" width="120" height="120">
                    <div class="mx-10 d-inline-block">
                        <h2 class="${jobSeeker.full_name ? '' : 'd-none'}">${jobSeeker.full_name}</h2>
                        <h6> <span class="${
							jobSeeker.current_city_of_residence?.translations?.[currentLang].job_seeker ? '' : 'd-none'
						}">${jobSeeker.current_city_of_residence?.translations?.[currentLang].job_seeker}</span>
                        <span class="${
							jobSeeker.current_city_of_residence?.translations?.[currentLang].job_seeker &&
							jobSeeker.current_country_of_residence?.translations?.[currentLang].job_seeker
								? ''
								: 'd-none'
						}">-</span>
                        <span class="${
							jobSeeker.current_country_of_residence?.translations?.[currentLang].job_seeker
								? ''
								: 'd-none'
						}">${
						jobSeeker.current_country_of_residence?.translations?.[currentLang]?.job_seeker
					}</span></h6>
                        <h6 class="${jobSeeker.employee_id ? '' : 'd-none'}">${jobSeeker.employee_id}</h6>
                        <p class="${jobSeeker.summary ? '' : 'd-none'}">${jobSeeker.summary}</p>
                    </div>
                </div>
                <div class="section-body">
                    <h2>${this.translate.instant('job_seeker.contact_details')}</h2>
                    <div class="d-block w-100">
                        <div class="d-block w-100">
                            <div class="section-item">
                                <label>${this.translate.instant('job_seeker.email')}</label>
                                <p>${jobSeeker.email}</p>
                            </div>
                            <div class="section-item ${jobSeeker.mobile_number ? '' : 'd-none'}">
                                <label>${this.translate.instant('job_seeker.mobile_number')}</label>
                                <p>${jobSeeker.mobile_number}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="section-body">
                    <h2>${this.translate.instant('job_seeker.general_information')}</h2>
                    <div class="d-block w-100">
                        <div class="section-item ${
							jobSeeker.nationality?.translations?.[currentLang].job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.nationality')}</label>
                            <p>${jobSeeker.nationality?.translations?.[currentLang].job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.marital_status?.translations?.[currentLang].job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.marital_status')}</label>
                            <p>${jobSeeker.marital_status?.translations?.[currentLang].job_seeker}</p>
                        </div>
                        <div class="section-item ${jobSeeker.date_of_birth ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.date_of_birth')}</label>
                            <p>${String(jobSeeker.date_of_birth)?.replace('T00:00:00.000Z', '')}</p>
                        </div>
                        <div class="section-item ${jobSeeker.home_address ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.home_address')}</label>
                            <p>${jobSeeker.home_address}</p>
                        </div>
                        <div class="section-item ${
							this.isShowResidencyIdEnabled && jobSeeker.residency_id ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.residency_id')}</label>
                            <p>${jobSeeker.residency_id}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.gender?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.gender')}</label>
                            <p>${jobSeeker.gender?.translations?.[currentLang]?.job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.visa_status?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.visa_status')}</label>
                            <p>${jobSeeker.visa_status?.translations?.[currentLang].job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.sector_experience?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.sector')}</label>
                            <p>${jobSeeker.sector_experience?.translations?.[currentLang].job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.functional_area?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.functional_area')}</label>
                            <p>${jobSeeker.functional_area?.translations?.[currentLang]?.job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.highest_education?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.highest_education')}</label>
                            <p>${jobSeeker.highest_education?.translations?.[currentLang]?.job_seeker}</p>
                        </div>
                        <div class="section-item ${
							jobSeeker.experience_level?.translations?.[currentLang]?.job_seeker ? '' : 'd-none'
						}">
                            <label>${this.translate.instant('job_seeker.experience_level')}</label>
                            <p>${jobSeeker.experience_level?.translations?.[currentLang]?.job_seeker}</p>
                        </div>
                         <div class="section-item ${jobSeeker.years_of_experience ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.years_of_experience_v1')}</label>
                            <p>${jobSeeker.years_of_experience}</p>
                        </div>
                        <div class="section-item ${jobSeeker.languages?.length ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.languages')}</label>
                            <p>${this.getLanguages(jobSeeker)}</p>
                        </div>
                         <div class="section-item ${jobSeeker.driving_license ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.driving_license')}</label>
                            <p>${this.translate.instant('fields_list.' + String(jobSeeker.driving_license))}</p>
                        </div>
                        <div class="section-item ${jobSeeker.country_of_issue?.length ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.country_of_issue')}</label>
                            <p>${jobSeeker.country_of_issue
								?.map(country => country.translations?.[currentLang]?.job_seeker || country?.job_seeker)
								.join(comma)}</p>
                        </div>
                         <div class="section-item ${jobSeeker.tags?.length ? '' : 'd-none'}">
                            <label>${this.translate.instant('job_seeker.tags')}</label>
                            <p>${this.getTags(jobSeeker)}</p>
                        </div>
                    </div>
                </div>
                <div class="section-body ${jobSeeker.work_experiences?.length ? '' : 'd-none'}">
                    <h2>${this.translate.instant('job_seeker.work_experiences')}</h2>
                    <div class="d-block w-100">
                    ${this.getExperiences(jobSeeker)}
                    </div>
                </div>
                <div class="section-body ${jobSeeker.education_information?.length ? '' : 'd-none'}">
                    <h2>${this.translate.instant('job_seeker.education')}</h2>
                    <div class="d-block w-100">
                         ${this.getEducations(jobSeeker)}
                    </div>
                </div>
                <div class="section-body ${jobSeeker.certificates?.length ? '' : 'd-none'}">
                    <h2>${this.translate.instant('job_seeker.certificates')}</h2>
                      <div class="d-block w-100">
                         ${this.getCertificates(jobSeeker)}
        
                    </div>
                </div>
                <div class="section-body ${jobSeeker.skills?.length ? '' : 'd-none'}">
                    <h2>${translate.instant('fields_list.skills')}</h2>
                    <div class="d-block w-100">
                       <div class="section-item">
                            ${this.getSkills(jobSeeker)}
                        </div>
                    </div>
                </div>
                <div class="section-body ${Object.keys(jobSeeker?.custom_fields || {})?.length ? '' : 'd-none'}">
                <h2>${translate.instant('fields_list.additional_information')}</h2>
                    <div class="d-block w-100">
                        <div class="d-block w-100">
                        ${this.getCustomFields(jobSeeker, registrationForm)}
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
        `;
					subscribe.next(pdfTemplate);
				},
			);
		});
	}

	getRegistrationForm(id: string): Observable<RegistrationForm | null> {
		if (id) {
			return this.authService.getRegistrationFormMainData(id);
		}

		return of(null);
	}

	downloadProfile(profileTemplete: string): Observable<any> {
		return this.http.post(`${apiPaths.jobSeeker.downloadProfilePdf}`, { html_profile: profileTemplete });
	}
}
