import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicAllJobsComponent } from './public-all-jobs.component';

describe('PublicAllJobsComponent', () => {
	let component: PublicAllJobsComponent;
	let fixture: ComponentFixture<PublicAllJobsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublicAllJobsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublicAllJobsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
