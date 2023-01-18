import { ComponentFixture, TestBed } from '@angular/core/testing';
import { jobsSharedOffersListV2Component } from './jobs-shared-offers-list-v2.component';

describe('jobsSharedOffersListV2Component', () => {
	let component: jobsSharedOffersListV2Component;
	let fixture: ComponentFixture<jobsSharedOffersListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [jobsSharedOffersListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(jobsSharedOffersListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
