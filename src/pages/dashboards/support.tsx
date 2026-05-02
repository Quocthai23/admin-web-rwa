import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Avatar,
  Button,
  Col,
  Flex,
  Image,
  Input,
  List,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  EyeOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';
import { Card, Loader } from '../../components/shared';
import { useAuth } from '../../hooks';
import {
  SupportTicket,
  SupportTicketDetail,
  SupportTicketMessage,
  SupportTicketStatus,
} from '../../types/api/support.types';
import { supportService } from '../../services/support/supportService';

const STATUS_LABELS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'OPEN', color: 'blue' },
  IN_PROGRESS: { label: 'IN_PROGRESS', color: 'gold' },
  RESOLVED: { label: 'RESOLVED', color: 'green' },
  CLOSED: { label: 'CLOSED', color: 'default' },
};

const PRIORITY_LABELS = ['low', 'medium', 'high', 'urgent'] as const;

const PRIORITY_MAP: Record<string, { label: string; color: string }> = {
  low: { label: 'LOW', color: 'default' },
  medium: { label: 'MEDIUM', color: 'cyan' },
  high: { label: 'HIGH', color: 'orange' },
  urgent: { label: 'URGENT', color: 'red' },
};

const normalizeStatus = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'number') {
    return STATUS_LABELS[value] ?? String(value);
  }

  const normalized = value.trim().toUpperCase();
  if (STATUS_MAP[normalized]) {
    return normalized;
  }

  const parsed = Number(value);
  if (!Number.isNaN(parsed) && STATUS_LABELS[parsed]) {
    return STATUS_LABELS[parsed];
  }

  return normalized;
};

const normalizePriority = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'number') {
    return PRIORITY_LABELS[value] ?? String(value);
  }

  const normalized = value.trim().toLowerCase();
  if (PRIORITY_MAP[normalized]) {
    return normalized;
  }

  const parsed = Number(value);
  if (!Number.isNaN(parsed) && PRIORITY_LABELS[parsed]) {
    return PRIORITY_LABELS[parsed];
  }

  return normalized;
};

const getStatusMeta = (value: number | string): { label: string; color: string } => {
  const key = normalizeStatus(value);
  return STATUS_MAP[key] || { label: key, color: 'default' };
};

const getPriorityMeta = (
  value: number | string
): { label: string; color: string } => {
  const key = normalizePriority(value);
  return PRIORITY_MAP[key] || { label: key.toUpperCase(), color: 'default' };
};

const formatDate = (value?: string | null): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

export const SupportDashboardPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | 'all'>('all');
  const [processingTicketId, setProcessingTicketId] = useState<string | null>(
    null
  );
  const [supportData, setSupportData] = useState<SupportTicket[]>([]);
  const [supportLoading, setSupportLoading] = useState(true);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageCursorCacheRef = useRef<Record<number, string | null>>({ 1: null });
  const pageDataCacheRef = useRef<Record<number, SupportTicket[]>>({});
  const pageTotalRef = useRef(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [activeTicketDetail, setActiveTicketDetail] =
    useState<SupportTicketDetail | null>(null);
  const [ticketMessages, setTicketMessages] = useState<SupportTicketMessage[]>(
    []
  );
  const [messagesCursor, setMessagesCursor] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [messageDraft, setMessageDraft] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedImagePreviewUrl, setSelectedImagePreviewUrl] = useState<
    string | null
  >(null);
  const [selectedImageName, setSelectedImageName] = useState<string>('');
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [apiMessage, contextHolder] = message.useMessage();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const resetTicketPaginationCache = useCallback(() => {
    pageCursorCacheRef.current = { 1: null };
    pageDataCacheRef.current = {};
    pageTotalRef.current = 0;
  }, []);

  const fetchSupportTickets = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      setSupportData([]);
      setSupportError('Missing access token. Please sign in again.');
      setSupportLoading(false);
      return;
    }

    setSupportLoading(true);
    setSupportError(null);

    try {
      const cachedPage = pageDataCacheRef.current[currentPage];
      if (cachedPage) {
        setSupportData(cachedPage);
        setTotal(pageTotalRef.current);
        return;
      }

      let pageCursor: string | undefined;
      let lastResult: Awaited<ReturnType<typeof supportService.list>> | null =
        null;

      for (let page = 1; page <= currentPage; page += 1) {
        const cachedPageData = pageDataCacheRef.current[page];
        const cachedNextCursor = pageCursorCacheRef.current[page + 1];

        if (
          cachedPageData &&
          (page === currentPage || typeof cachedNextCursor !== 'undefined')
        ) {
          pageCursor = cachedNextCursor ?? undefined;
          lastResult = {
            data: cachedPageData,
            total: pageTotalRef.current,
            nextCursor: pageCursor ?? null,
          };

          if (page === currentPage) {
            setSupportData(cachedPageData);
            setTotal(pageTotalRef.current);
            return;
          }

          continue;
        }

        const result = await supportService.list({
          take: pageSize,
          ...(pageCursor ? { cursor: pageCursor } : {}),
          ...(statusFilter !== 'all'
            ? { status: [statusFilter as SupportTicketStatus] }
            : {}),
        });

        pageDataCacheRef.current[page] = result.data ?? [];
        pageCursorCacheRef.current[page + 1] = result.nextCursor ?? null;
        pageTotalRef.current = result.total ?? 0;
        pageCursor = result.nextCursor ?? undefined;
        lastResult = result;

        if (page === currentPage) {
          setSupportData(result.data ?? []);
          setTotal(result.total ?? 0);
          return;
        }

        if (!pageCursor) {
          break;
        }
      }

      setSupportData(pageDataCacheRef.current[currentPage] ?? []);
      setTotal(lastResult?.total ?? pageTotalRef.current);
    } catch (error) {
      setSupportData([]);
      setSupportError(
        error instanceof Error
          ? error.message
          : 'Failed to load support tickets'
      );
    } finally {
      setSupportLoading(false);
    }
  }, [authLoading, isAuthenticated, pageSize, currentPage, statusFilter]);

  useEffect(() => {
    void fetchSupportTickets();
  }, [fetchSupportTickets]);

  useEffect(() => {
    resetTicketPaginationCache();
    setCurrentPage(1);
  }, [pageSize, statusFilter, resetTicketPaginationCache]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const supportErrorMessage = supportError || 'Unknown error';

  const fetchTicketConversation = useCallback(
    async (ticketId: string, cursor?: string | null, retryAfterJoin = false) => {
      setChatLoading(true);

      try {
        const [detail, messages] = await Promise.all([
          supportService.getDetail(ticketId),
          supportService.getMessages(ticketId, {
            take: 30,
            ...(cursor ? { cursor } : {}),
          }),
        ]);

        setActiveTicketDetail(detail);
        setMessagesCursor(messages.nextCursor);
        setTicketMessages((prev) =>
          cursor ? [...prev, ...(messages.data ?? [])] : messages.data ?? []
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to load ticket conversation';
        
        // If user hasn't joined and this is the first attempt, try to join automatically
        if (
          !retryAfterJoin &&
          errorMessage.toLowerCase().includes('not ticket owner')
        ) {
          try {
            await supportService.join(ticketId);
            apiMessage.success('Automatically joined ticket');
            // Retry fetching after successful join
            setChatLoading(false);
            await fetchTicketConversation(ticketId, cursor, true);
            return;
          } catch (joinError) {
            const joinErrorMessage =
              joinError instanceof Error
                ? joinError.message
                : 'Failed to join ticket';
            apiMessage.error(joinErrorMessage);
          }
        } else {
          apiMessage.error(errorMessage);
        }
      } finally {
        setChatLoading(false);
      }
    },
    [apiMessage]
  );

  const openTicketChat = useCallback(
    async (ticketId: string) => {
      setActiveTicketId(ticketId);
      setMessageDraft('');
      setTicketMessages([]);
      setMessagesCursor(null);
      setChatOpen(true);
      await fetchTicketConversation(ticketId);
    },
    [fetchTicketConversation]
  );

  const handleJoinTicket = async (ticketId: string) => {
    try {
      setProcessingTicketId(ticketId);
      await supportService.join(ticketId);
      apiMessage.success('Joined ticket successfully');
      await fetchSupportTickets();
      if (chatOpen && activeTicketId === ticketId) {
        await fetchTicketConversation(ticketId);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to join ticket';
      apiMessage.error(errorMessage);
    } finally {
      setProcessingTicketId(null);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      setProcessingTicketId(ticketId);
      await supportService.update(ticketId, { status: 2 });
      apiMessage.success('Ticket marked as resolved');
      await fetchSupportTickets();
      if (chatOpen && activeTicketId === ticketId) {
        await fetchTicketConversation(ticketId);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update ticket';
      apiMessage.error(errorMessage);
    } finally {
      setProcessingTicketId(null);
    }
  };

  const filteredTickets = useMemo(() => {
    const keyword = (search ?? '').trim().toLowerCase();

    if (!keyword) {
      return supportData;
    }

    return supportData.filter((ticket) => {
      const ticketId = ticket.id ?? '';
      const ticketTitle = ticket.title ?? '';
      const ticketSubject = ticket.subject ?? '';
      const createdByUserId = ticket.createdByUserId ?? '';

      return (
        ticketId.toLowerCase().includes(keyword) ||
        ticketTitle.toLowerCase().includes(keyword) ||
        ticketSubject.toLowerCase().includes(keyword) ||
        createdByUserId.toLowerCase().includes(keyword)
      );
    });
  }, [search, supportData]);

  const paginationTotal = (search ?? '').trim() ? filteredTickets.length : total;

  const currentUserId = user?.id ?? '';

  const participantUserMap = useMemo(() => {
    const map = new Map<string, string>();

    activeTicketDetail?.participants?.forEach((participant) => {
      const userName =
        participant.user?.username ||
        participant.user?.email ||
        participant.userId;
      map.set(participant.userId, userName);
    });

    if (activeTicketDetail?.createdByUser?.id) {
      map.set(
        activeTicketDetail.createdByUser.id,
        activeTicketDetail.createdByUser.username ||
          activeTicketDetail.createdByUser.email ||
          activeTicketDetail.createdByUser.id
      );
    }

    return map;
  }, [activeTicketDetail]);

  const hasJoinedActiveTicket = useMemo(() => {
    if (!activeTicketDetail || !currentUserId) {
      return false;
    }

    const participants = activeTicketDetail.participants ?? [];

    return participants.some(
      (participant) => participant.userId === currentUserId
    );
  }, [activeTicketDetail, currentUserId]);

  const handlePaginationChange = (page: number, pageSize: number) => {
    setCurrentPage(page);
    setPageSize(pageSize);
  };

  const activeTicketStatus = activeTicketDetail
    ? normalizeStatus(activeTicketDetail.status)
    : null;
  const canResolveActiveTicket =
    activeTicketStatus === 'OPEN' || activeTicketStatus === 'IN_PROGRESS';

  const getSenderDisplayName = (senderId: string): string => {
    if (senderId === currentUserId) {
      return 'You';
    }

    return participantUserMap.get(senderId) || senderId;
  };

  const isImageMessage = (item: SupportTicketMessage): boolean => {
    return Number(item.messageType) === 1;
  };

  const clearSelectedImage = () => {
    if (selectedImagePreviewUrl) {
      URL.revokeObjectURL(selectedImagePreviewUrl);
    }
    setSelectedImageFile(null);
    setSelectedImagePreviewUrl(null);
    setSelectedImageName('');
  };

  useEffect(() => {
    return () => {
      if (selectedImagePreviewUrl) {
        URL.revokeObjectURL(selectedImagePreviewUrl);
      }
    };
  }, [selectedImagePreviewUrl]);

  const handleImageSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      apiMessage.error('Please select an image file.');
      event.target.value = '';
      return;
    }

    if (selectedImagePreviewUrl) {
      URL.revokeObjectURL(selectedImagePreviewUrl);
    }

    setSelectedImageFile(file);
    setSelectedImagePreviewUrl(URL.createObjectURL(file));
    setSelectedImageName(file.name);
    event.target.value = '';
  };

  const handleLoadMoreMessages = async () => {
    if (!activeTicketId || !messagesCursor || chatLoading) {
      return;
    }

    await fetchTicketConversation(activeTicketId, messagesCursor);
  };

  const handleSendMessage = async () => {
    if (!activeTicketId) {
      return;
    }

    const textContent = (messageDraft ?? '').trim();
    const imageFile = selectedImageFile;

    if (!textContent && !imageFile) {
      return;
    }

    try {
      setChatSending(true);

      if (imageFile) {
        const imageUrl = await supportService.uploadImage(imageFile);
        await supportService.sendMessage(activeTicketId, {
          content: imageUrl,
          messageType: 1,
        });
      }

      if (textContent) {
        await supportService.sendMessage(activeTicketId, {
          content: textContent,
          messageType: 0,
        });
      }

      clearSelectedImage();
      setMessageDraft('');
      await fetchTicketConversation(activeTicketId);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to send message';
      apiMessage.error(errorMessage);
    } finally {
      setChatSending(false);
    }
  };

  const columns: TableColumnsType<SupportTicket> = [
    {
      title: 'Ticket ID',
      dataIndex: 'id',
      key: 'id',
      width: 220,
      ellipsis: true,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (value: string) => value || '-',
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
      width: 160,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 130,
      render: (value: number | string) => {
        const info = getPriorityMeta(value);

        return <Tag color={info.color}>{info.label}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (value: number | string) => {
        const info = getStatusMeta(value);

        return <Tag color={info.color}>{info.label}</Tag>;
      },
    },
    {
      title: 'Created By',
      dataIndex: 'createdByUserId',
      key: 'createdByUserId',
      width: 220,
      ellipsis: true,
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 90,
      render: (_: unknown, record: SupportTicket) => {
        return (
          <Space>
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => void openTicketChat(record.id)}
            >
              View
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      {contextHolder}
      <Helmet>
        <title>Support Dashboard</title>
      </Helmet>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Flex vertical gap="middle">
              <Space wrap>
                <Input
                  value={search}
                  placeholder="Search by id, title, subject, user id"
                  prefix={<SearchOutlined />}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: 320 }}
                  allowClear
                />
                <Select<number | 'all'>
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value)}
                  style={{ width: 180 }}
                  options={[
                    { label: 'All status', value: 'all' },
                    { label: 'Open', value: 0 },
                    { label: 'In progress', value: 1 },
                    { label: 'Resolved', value: 2 },
                    { label: 'Closed', value: 3 },
                  ]}
                />
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    resetTicketPaginationCache();
                    setSearch('');
                    setStatusFilter('all');
                    setCurrentPage(1);
                  }}
                  loading={supportLoading}
                >
                  Refresh
                </Button>
              </Space>

              {supportError ? (
                <Alert
                  type="error"
                  showIcon
                  message="Cannot load support tickets"
                  description={supportErrorMessage}
                />
              ) : supportLoading ? (
                <Loader />
              ) : (
                <>
                  <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={filteredTickets}
                    pagination={{
                      pageSize,
                      current: currentPage,
                      total: paginationTotal,
                      showSizeChanger: true,
                      pageSizeOptions: ['5', '10', '20', '30'],
                      onChange: handlePaginationChange,
                    }}
                    scroll={{ x: 1300 }}
                    sticky
                  />
                </>
              )}
            </Flex>
          </Card>
        </Col>
      </Row>

      <Modal
        title={
          activeTicketId ? `Ticket Messages • ${activeTicketId}` : 'Messages'
        }
        open={chatOpen}
        onCancel={() => {
          setChatOpen(false);
          setActiveTicketId(null);
          setActiveTicketDetail(null);
          setTicketMessages([]);
          setMessagesCursor(null);
          setMessageDraft('');
          clearSelectedImage();
        }}
        width={760}
        footer={[
          <Button
            key="join"
            onClick={() =>
              activeTicketId && void handleJoinTicket(activeTicketId)
            }
            disabled={hasJoinedActiveTicket || !activeTicketId}
            loading={!!activeTicketId && processingTicketId === activeTicketId}
          >
            Join
          </Button>,
          <Popconfirm
            key="resolve-confirm"
            title="Mark this ticket as resolved?"
            onConfirm={() =>
              activeTicketId && void handleResolveTicket(activeTicketId)
            }
            okButtonProps={{
              loading:
                !!activeTicketId &&
                processingTicketId === activeTicketId &&
                canResolveActiveTicket,
            }}
            disabled={!canResolveActiveTicket || !activeTicketId}
          >
            <Button
              key="resolve"
              disabled={!canResolveActiveTicket || !activeTicketId}
            >
              Resolve
            </Button>
          </Popconfirm>,
        ]}
      >
        <Flex vertical gap="middle">
          {activeTicketDetail && (
            <Space wrap>
              <Tag>
                Status:{' '}
                {getStatusMeta(activeTicketDetail.status).label}
              </Tag>
              <Tag>
                Participants: {activeTicketDetail.participants?.length ?? 0}
              </Tag>
              <Tag color={hasJoinedActiveTicket ? 'green' : 'default'}>
                {hasJoinedActiveTicket ? 'Joined' : 'Not joined'}
              </Tag>
            </Space>
          )}

          {chatLoading ? (
            <Flex justify="center" style={{ padding: 24 }}>
              <Spin />
            </Flex>
          ) : (
            <>
              {messagesCursor && (
                <Button onClick={() => void handleLoadMoreMessages()}>
                  Load older messages
                </Button>
              )}

              <List
                bordered
                dataSource={ticketMessages}
                locale={{ emptyText: 'No messages yet' }}
                style={{ maxHeight: 360, overflowY: 'auto' }}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar>
                          {getSenderDisplayName(item.senderId).charAt(0) || '?'}
                        </Avatar>
                      }
                      title={
                        <Space>
                          <Typography.Text strong>
                            {getSenderDisplayName(item.senderId)}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            {formatDate(item.createdAt)}
                          </Typography.Text>
                        </Space>
                      }
                      description={
                        isImageMessage(item) ? (
                          <Image
                            src={item.content}
                            alt="support message"
                            style={{
                              maxWidth: 220,
                              maxHeight: 220,
                              borderRadius: 8,
                              objectFit: 'cover',
                            }}
                            preview={{
                              mask: 'View',
                            }}
                          />
                        ) : (
                          item.content
                        )
                      }
                    />
                  </List.Item>
                )}
              />

              {selectedImagePreviewUrl && (
                <Flex vertical gap={6}>
                  <Typography.Text type="secondary">
                    Selected image: {selectedImageName || 'image'}
                  </Typography.Text>
                  <img
                    src={selectedImagePreviewUrl}
                    alt="selected upload"
                    style={{
                      maxWidth: 180,
                      maxHeight: 180,
                      borderRadius: 8,
                      objectFit: 'cover',
                    }}
                  />
                  <Button
                    onClick={() => {
                      clearSelectedImage();
                    }}
                  >
                    Remove image
                  </Button>
                </Flex>
              )}

              <Space.Compact style={{ width: '100%' }}>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageSelection}
                  disabled={!hasJoinedActiveTicket || !activeTicketId}
                />
                <Button
                  icon={<PaperClipOutlined />}
                  disabled={!hasJoinedActiveTicket || !activeTicketId}
                  onClick={() => imageInputRef.current?.click()}
                >
                  Image
                </Button>
                <Input
                  value={messageDraft}
                  onChange={(event) => setMessageDraft(event.target.value)}
                  placeholder={
                    hasJoinedActiveTicket
                      ? 'Type your message or select an image...'
                      : 'Join this ticket to start chatting'
                  }
                  onPressEnter={() => void handleSendMessage()}
                  disabled={!hasJoinedActiveTicket || !activeTicketId}
                />
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={() => void handleSendMessage()}
                  loading={chatSending}
                  disabled={!hasJoinedActiveTicket || !activeTicketId}
                >
                  Send
                </Button>
              </Space.Compact>
            </>
          )}
        </Flex>
      </Modal>
    </div>
  );
};
