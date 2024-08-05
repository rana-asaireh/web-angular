import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchTagsV2Component } from './search-tags-v2.component';

describe('SearchTagsV2Component', () => {
	let component: SearchTagsV2Component;
	let fixture: ComponentFixture<SearchTagsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SearchTagsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SearchTagsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
