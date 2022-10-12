import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobsV2Component } from './my-jobs-v2.component';

describe('MyJobsV2Component', () => {
	let component: MyJobsV2Component;
	let fixture: ComponentFixture<MyJobsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
