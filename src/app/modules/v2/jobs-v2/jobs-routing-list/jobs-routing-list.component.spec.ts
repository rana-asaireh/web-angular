import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsRoutingListComponent } from './jobs-routing-list.component';

describe('JobsRoutingListComponent', () => {
	let component: JobsRoutingListComponent;
	let fixture: ComponentFixture<JobsRoutingListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsRoutingListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsRoutingListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
