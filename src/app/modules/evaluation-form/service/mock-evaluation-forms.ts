import { Observable, of } from 'rxjs';
import { EvaluationFormsService } from './evaluation-forms.service';
export class MockEvaluationFormsService extends EvaluationFormsService{
	get(filter: {}): Observable<any> {
        return of({
            "docs": [
                {
                    "deleted": false,
                    "_id": "60099cbbf9501f33e00e4a0c",
                    "name": "General",
                    "categories": [
                        {
                            "_id": "60099cbbf9501f33e00e4a0d",
                            "name": "General Criteria 1",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a0e",
                                    "display_name": "General Criteria 1",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        },
                        {
                            "_id": "60099cbbf9501f33e00e4a0f",
                            "name": "General Criteria 2",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a10",
                                    "display_name": "General Criteria 2",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        }
                    ],
                    "__v": 0,
                    "createdAt": "2021-01-21T15:24:43.510Z",
                    "updatedAt": "2021-01-21T15:24:43.510Z"
                },
                {
                    "deleted": false,
                    "_id": "60099cbbf9501f33e00e4a11",
                    "name": "Technical Competencies",
                    "categories": [
                        {
                            "_id": "60099cbbf9501f33e00e4a12",
                            "name": "Technical Competencies Criteria 1",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a13",
                                    "display_name": "Technical Competencies Criteria 1",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        },
                        {
                            "_id": "60099cbbf9501f33e00e4a14",
                            "name": "Technical Competencies Criteria 2",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a15",
                                    "display_name": "Technical Competencies Criteria 2",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        }
                    ],
                    "__v": 0,
                    "createdAt": "2021-01-21T15:24:43.510Z",
                    "updatedAt": "2021-01-21T15:24:43.510Z"
                },
                {
                    "deleted": false,
                    "_id": "60099cbbf9501f33e00e4a16",
                    "name": "Behavioral Competency",
                    "categories": [
                        {
                            "_id": "60099cbbf9501f33e00e4a17",
                            "name": "Behavioral Competency Criteria 1",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a18",
                                    "display_name": "Behavioral Competency Criteria 1",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        },
                        {
                            "_id": "60099cbbf9501f33e00e4a19",
                            "name": "Behavioral Competency Criteria 2",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a1a",
                                    "display_name": "Behavioral Competency Criteria 2",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        }
                    ],
                    "__v": 0,
                    "createdAt": "2021-01-21T15:24:43.511Z",
                    "updatedAt": "2021-01-21T15:24:43.511Z"
                },
                {
                    "deleted": false,
                    "_id": "60099cbbf9501f33e00e4a1b",
                    "name": "Skills",
                    "categories": [
                        {
                            "_id": "60099cbbf9501f33e00e4a1c",
                            "name": "Skills Criteria 1",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a1d",
                                    "display_name": "Skills Criteria 1",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.5
                        },
                        {
                            "_id": "60099cbbf9501f33e00e4a1e",
                            "name": "Skills Criteria 2",
                            "criteria": [
                                {
                                    "_id": "60099cbbf9501f33e00e4a1f",
                                    "display_name": "Skills Criteria 2",
                                    "weight": 0.5
                                }
                            ],
                            "weight": 0.25
                        }
                    ],
                    "__v": 0,
                    "createdAt": "2021-01-21T15:24:43.511Z",
                    "updatedAt": "2021-01-21T15:24:43.511Z"
                }
            ],
            "totalDocs": 4,
            "limit": 10,
            "totalPages": 1,
            "page": 1,
            "pagingCounter": 1,
            "hasPrevPage": false,
            "hasNextPage": false,
            "prevPage": null,
            "nextPage": null
        })
    }
}
