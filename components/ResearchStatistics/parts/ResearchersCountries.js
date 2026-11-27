import {useData} from "../../../utils/hooks/useData";
import {Col, Empty, Row, Spin, Table} from "antd";
import {Pie} from '@ant-design/plots';
import React from "react";

const ResearchersCountries = ({params}) => {
    const {data, loading} = useData('/v1/research/statistics/researcher-countries', params);
    const countries = data ? data['by_country'] : [];

    const config = {
        appendPadding: 10,
        data: countries,
        angleField: 'total',
        colorField: 'country',
        radius: 1,
        innerRadius: 0.6,
        label: {
            type: 'inner',
            offset: '-50%',
            content: '{value}',
            style: {
                textAlign: 'center',
                fontSize: 14,
            },
        },
        interactions: [
            {type: 'element-selected'},
            {type: 'element-active'},
        ],
        statistic: {
            title: false,
            content: {
                content: data ? `${data['total']}` : '',
            },
        },
    };

    const columns = [
        {
            title: 'Country',
            dataIndex: 'country',
            key: 'country',
        },
        {
            title: 'No. of researchers',
            dataIndex: 'total',
            key: 'total',
            width: 150,
            align: 'right',
        },
    ];

    return (
        <Row gutter={[24, 24]}>
            <Col xs={24} md={12}>
                <h3>Registered researchers by country</h3>
                <Spin spinning={loading}>
                    {countries.length > 0 ? <Pie {...config} /> : <Empty description="No registrations" />}
                </Spin>
            </Col>
            <Col xs={24} md={12}>
                <h3>Researchers by country</h3>
                <Table
                    bordered={true}
                    loading={loading}
                    size="small"
                    pagination={{
                        defaultPageSize: 10,
                        showQuickJumper: true,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '30', '50', '100'],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} countries`,
                    }}
                    rowKey="country"
                    dataSource={countries}
                    columns={columns}
                />
            </Col>
        </Row>
    );
};

export default ResearchersCountries;
