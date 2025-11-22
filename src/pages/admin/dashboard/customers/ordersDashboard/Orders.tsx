import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import {useRef, useState} from 'react';
import {requestGet, requestPost} from "@/api/api.ts";
import type {TApiPaginateResponse, TApiResponse, TMetaData, TOrders, TUser} from "@/type/type.ts";
import {ORDERS} from "@/api/url.ts";
import {type Column, DataTable, type DataTableRef} from "@/pages/components/DataTable/Table.tsx";
import {formatDate} from "@/pages/util/formatter.ts";

type TResponsePayment = {
    snapToken: any;
    orderId: string;

};

const columns: Column<TOrders>[] = [
    {
        key: 'transaction_id',
        label: 'Transaksi ID',
    },
    {
        key: 'user.name',
        label: 'Customer Name',
        format: (val : TUser) =>  val.name,
    },
    {
        key: 'created_at',
        label: 'Orders Date',
        format: (val) => formatDate(val),
    },
    {
        key: 'table_number',
        label: 'Table Number',
        align: 'center',
    },
    {
        key: 'status',
        label: 'Status',
        align: 'center',
        // format: (_, row: TOrders) => <ActionUpdateStatus data={row}/>,
    },
    {
        key: 'total_price',
        label: 'Total Amount',
        align: 'right',
        format: (val) =>
            `Rp ${new Intl.NumberFormat('id-ID', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(val)}`,

    }
]


export const Orders = () => {

    const tableRef = useRef<DataTableRef>(null);
    const [dataTables, setDataTables] = useState<TMetaData<TOrders>>({} as TMetaData<TOrders>);
    const [loading, setLoading] = useState(false);

    const getDataOrder = () => {
        setLoading(true);
        const params = {
            page: 1,
            pageSize: tableRef.current?.getPageSize(),
        }
        requestGet<TApiPaginateResponse<TOrders>>(ORDERS, params)
            .then((res) => {
                if (res.success) {
                    setDataTables(res.meta_data)
                }
            }).finally(() => {
            setLoading(false);
        })
    }

    const onActionClick = (mode: string, data: TOrders) => {
        console.log(mode, data);
    }
    return (
        <Box>
            <Typography>Orders</Typography>
            <PaymentButton/>
            <DataTable<TOrders>
                ref={tableRef}
                // params={paramsFilter}
                url={ORDERS}
                columns={columns}
                data={dataTables}
                loading={loading}
                action
                onActionClick={onActionClick}/>
        </Box>
    )
}

function PaymentButton() {
    const [loading, setLoading] = useState(false);

    const payNow = async () => {
        setLoading(true);
        const payload = {
            amount: 100000,
            name: "Fauzi",
            email: "fauzi@example.com"
        }

        // 1. MINTA SNAP TOKEN KE BACKEND
        requestPost<TApiResponse<TResponsePayment>, typeof payload>('/create-transaction', payload)
            .then(response => {
                const data = response.data;
                const snapToken = data.snapToken;
                window.snap.pay(snapToken, {
                    onSuccess: function(result) {
                        alert("Pembayaran berhasil! 🎉");
                    },
                    onPending: function(result) {
                        alert("Transaksi pending, silakan selesaikan pembayaran.");
                    },
                    onError: function(result) {
                        alert("Pembayaran gagal atau terjadi error.");
                    },
                    onClose: function() {
                        alert("Pop up ditutup sebelum selesai.");
                    }
                });
            }).catch(err => {
            console.log(err);
            })
        setLoading(false);
    };

    return (
        <button disabled={loading} onClick={payNow}>
            {loading ? "Processing..." : "Bayar Sekarang"}
        </button>
    );
}
