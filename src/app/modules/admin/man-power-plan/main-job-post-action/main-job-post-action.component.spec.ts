import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainJobPostActionComponent } from './main-job-post-action.component';

describe('MainJobPostActionComponent', () => {
	let component: MainJobPostActionComponent;
	let fixture: ComponentFixture<MainJobPostActionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MainJobPostActionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MainJobPostActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
