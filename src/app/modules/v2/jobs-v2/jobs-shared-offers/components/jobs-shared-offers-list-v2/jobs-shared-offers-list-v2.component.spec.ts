import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobsSharedOffersListV2Component } from './jobs-shared-offers-list-v2.component';

describe('JobsSharedOffersListV2Component', () => {
	let component: JobsSharedOffersListV2Component;
	let fixture: ComponentFixture<JobsSharedOffersListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsSharedOffersListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsSharedOffersListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
