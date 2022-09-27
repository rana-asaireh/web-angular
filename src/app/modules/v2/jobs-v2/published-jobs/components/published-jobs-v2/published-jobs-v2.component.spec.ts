import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishedJobsV2Component } from './published-jobs-v2.component';

describe('PublishedJobsV2Component', () => {
	let component: PublishedJobsV2Component;
	let fixture: ComponentFixture<PublishedJobsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublishedJobsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublishedJobsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
