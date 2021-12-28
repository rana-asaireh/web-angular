import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectSubfieldsComponent } from './project-subfields.component';

describe('ProjectSubfieldsComponent', () => {
	let component: ProjectSubfieldsComponent;
	let fixture: ComponentFixture<ProjectSubfieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProjectSubfieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProjectSubfieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
